-- Teacher-editable coin payout per battle (see GachaEconomy.CoinRates).
ALTER TABLE gacha_config
    ADD COLUMN coin_base INTEGER NOT NULL DEFAULT 60,
    ADD COLUMN coin_per_correct INTEGER NOT NULL DEFAULT 5,
    ADD COLUMN coin_practice1 INTEGER NOT NULL DEFAULT 80,
    ADD COLUMN coin_practice2 INTEGER NOT NULL DEFAULT 50,
    ADD COLUMN coin_practice3 INTEGER NOT NULL DEFAULT 25;
