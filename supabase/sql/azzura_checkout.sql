-- Review and run in Supabase SQL Editor. Transaction + stock updates are atomic.
create or replace function public.azzura_checkout(p_items jsonb,p_payment_method text,p_amount_paid numeric,p_discount numeric default 0)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_profile public.azzura_profiles%rowtype; v_sale public.azzura_sales%rowtype; v_item jsonb; v_product public.azzura_products%rowtype; v_qty numeric; v_stock numeric; v_subtotal numeric:=0; v_total numeric; v_invoice text;
begin
 if v_user is null then raise exception 'Harus login'; end if;
 select * into v_profile from public.azzura_profiles where id=v_user;
 if not found then raise exception 'Profil akun tidak ditemukan'; end if;
 if v_profile.role not in ('owner','cashier') or v_profile.branch_id is null then raise exception 'Role atau cabang akun belum valid'; end if;
 if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Keranjang kosong'; end if;
 if p_discount<0 then raise exception 'Diskon tidak valid'; end if;
 for v_item in select value from jsonb_array_elements(p_items) loop
  v_qty:=(v_item->>'quantity')::numeric; if v_qty<=0 then raise exception 'Jumlah harus lebih dari nol'; end if;
  select * into v_product from public.azzura_products where id=(v_item->>'product_id')::uuid and is_active=true;
  if not found then raise exception 'Produk tidak ditemukan atau nonaktif'; end if;
  select stock_qty into v_stock from public.azzura_branch_stock where branch_id=v_profile.branch_id and product_id=v_product.id for update;
  if not found or v_stock<v_qty then raise exception 'Stok tidak cukup: %',v_product.product_name; end if;
  v_subtotal:=v_subtotal+v_product.selling_price*v_qty;
 end loop;
 v_total:=greatest(v_subtotal-p_discount,0); if p_amount_paid<v_total then raise exception 'Pembayaran kurang'; end if;
 v_invoice:='AZ-'||to_char(now(),'YYYYMMDD-HH24MISS')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
 insert into public.azzura_sales(invoice_number,branch_id,cashier_id,subtotal,discount,total,payment_method,amount_paid,change_amount,status)
 values(v_invoice,v_profile.branch_id,v_user,v_subtotal,p_discount,v_total,p_payment_method,p_amount_paid,p_amount_paid-v_total,'completed') returning * into v_sale;
 for v_item in select value from jsonb_array_elements(p_items) loop
  v_qty:=(v_item->>'quantity')::numeric; select * into v_product from public.azzura_products where id=(v_item->>'product_id')::uuid;
  insert into public.azzura_sale_items(sale_id,product_id,product_name,quantity,unit_price,subtotal) values(v_sale.id,v_product.id,v_product.product_name,v_qty,v_product.selling_price,v_qty*v_product.selling_price);
  update public.azzura_branch_stock set stock_qty=stock_qty-v_qty,updated_at=now() where branch_id=v_profile.branch_id and product_id=v_product.id;
 end loop;
 return jsonb_build_object('id',v_sale.id,'invoice_number',v_sale.invoice_number,'total',v_sale.total);
end;$$;
revoke all on function public.azzura_checkout(jsonb,text,numeric,numeric) from public;
grant execute on function public.azzura_checkout(jsonb,text,numeric,numeric) to authenticated;
