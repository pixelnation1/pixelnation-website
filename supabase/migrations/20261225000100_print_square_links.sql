create unique index print_lab_single_square_variation
on public.print_lab_products((product->>'squareId'))
where coalesce(product->>'squareId','')<>'' and product->>'archived'='false';
