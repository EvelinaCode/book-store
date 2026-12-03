-- Rename the price column and preserve existing values.
ALTER TABLE "Book"
RENAME COLUMN "price" TO "priceAgorot";

-- Convert existing prices from ILS to agorot.
ALTER TABLE "Book"
ALTER COLUMN "priceAgorot"
TYPE INTEGER
USING ROUND("priceAgorot" * 100)::INTEGER;