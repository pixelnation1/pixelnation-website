-- Prevent simultaneous edits assigning multiple products to one design.
create unique index print_lab_one_listing_per_design
on public.print_lab_products ((product->>'listing'))
where coalesce(product->>'listing','') <> '' and product->>'archived' = 'false';
