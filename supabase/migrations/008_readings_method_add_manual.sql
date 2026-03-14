-- Add 'manual' to the readings method check constraint
-- Manual readings are entered by hand (not cast via coin/yarrow)
ALTER TABLE readings DROP CONSTRAINT readings_method_check;
ALTER TABLE readings ADD CONSTRAINT readings_method_check CHECK (method IN ('coin', 'yarrow', 'manual'));
