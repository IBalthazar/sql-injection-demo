

DROP TABLE IF EXISTS Transaction CASCADE;
DROP TABLE IF EXISTS Account CASCADE;
DROP TABLE IF EXISTS Customer CASCADE;


CREATE TABLE customer (
  Id INT PRIMARY KEY, 
  Name VARCHAR(255) NOT NULL, 
  Email VARCHAR(255) NOT NULL, 
  Password VARCHAR(255) NOT NULL 
); 

CREATE TABLE Account (
  Id INT PRIMARY KEY, 
  Cust_Id INT REFERENCES customer(Id) ON DELETE CASCADE, 
  Account_Num VARCHAR(25) UNIQUE NOT NULL, 
  Account_Type TEXT NOT NULL CHECK (Account_Type in ('Savings', 'Checking', 'Credit')), 
  Balance NUMERIC(19, 4)
); 

CREATE TABLE Transaction (
  Transaction_id SERIAL PRIMARY KEY, 
  Acc_id INT REFERENCES Account(id), 
  Amount NUMERIC(19, 4) NOT NULL, 
  Transaction_Type TEXT NOT NULL CHECK (Transaction_Type in ('Deposit', 'Withdrawal', 'Transfer In', 'Transfer Out')), 
  Transaction_Date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP 
);






