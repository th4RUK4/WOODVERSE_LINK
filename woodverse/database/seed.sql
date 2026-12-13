BEGIN;
-- Development seed entry point.
-- Runs all use-case seed files in dependency order.
\ir seeds/00_reset.sql
\ir seeds/01_users.sql
\ir seeds/02_vendors.sql
\ir seeds/03_products.sql
\ir seeds/04_fabric_options.sql
\ir seeds/05_paint_options.sql
\ir seeds/06_product_customizations.sql
\ir seeds/07_customization_requests.sql
\ir seeds/08_orders.sql
\ir seeds/09_quotations.sql
\ir seeds/10_messages.sql
COMMIT;