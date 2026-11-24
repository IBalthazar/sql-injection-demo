

BEGIN; 

INSERT INTO Customer (Id, Name, Email, Password) 
VALUES 
(1, 'Leslie Knope', 'LKnope@gmail.com', 'password123'),
(2, 'Ron Swanson', 'RSwanson@gmail.com', 'pyramidofgreatness'),
(3, 'Ann Perkins', 'APerkins@gmail.com', 'parks456'),
(4, 'Tom Haverford', 'THaverford@gmail.com', 'snake_juice'),
(5, 'April Ludgate', 'ALudgate@gmail.com', 'ihateparks1234'),
(6, 'Andy Dwyer', 'ADwyer@gmail.com', 'thisismypassword'),
(7, 'Ben Wyatt', 'BWyatt@gmail.com', 'Calzone'),
(8, 'Chris Traeger', 'CTreager@gmail.com', 'microchip');


INSERT INTO Account(Id, Cust_Id, Account_Num, Account_Type, Balance)
VALUES 
(100, 1, '10027620382','Savings', 2500.00),
(200, 1, '23726497082','Checking', 10000.00), 
(300, 2, '98462519468','Checking', 25000.00),
(400, 3, '52381911720', 'Savings', 50000.00), 
(500, 3, '39275410328', 'Credit', 3500.00),
(600, 4, '73462011933', 'Credit', 4500.00), 
(700, 4, '19374244720', 'Savings', 22000.00), 
(800, 5, '66672946298', 'Checking', 3250.00), 
(900, 6, '12345678900', 'Savings', 0.40), 
(1000, 7,'76294640282', 'Savings', 80000.00), 
(1100, 7,'35273119470', 'Checking', 8820.62), 
(1200, 7,'86552946402', 'Credit', 25000.80), 
(1300, 8,'11254927661', 'Credit', 85000.00), 
(1400, 8,'84625582535', 'Savings', 100000.00), 
(1500, 8, '9276255627', 'Checking', 45000.00);


INSERT INTO Transaction(Acc_Id, Amount, Transaction_Type, Transaction_Date) 
VALUES 
(100, 500.00, 'Deposit', CURRENT_TIMESTAMP - INTERVAl '8 days'), 
(100, 250.00, 'Withdrawal',CURRENT_TIMESTAMP - INTERVAL '5 days'), 

(200, 5000.00, 'Deposit', CURRENT_TIMESTAMP - INTERVAL '1 day'),
(200, 250.00, 'Withdrawal', CURRENT_TIMESTAMP - INTERVAL '4 hours'), 

(300, 100.00, 'Deposit', CURRENT_TIMESTAMP - INTERVAL '3 days'),
(300, 500.00, 'Deposit', CURRENT_TIMESTAMP - INTERVAL '8 days'), 

(400, 832.40, 'Deposit', CURRENT_TIMESTAMP - INTERVAL '2 weeks'), 
(400, 50.00, 'Withdrawal', CURRENT_TIMESTAMP - INTERVAL '7 days 20 minutes'), 

(700, 800.00, 'Deposit', CURRENT_TIMESTAMP - INTERVAL '3 months'),

(800, 1200.00,'Deposit', CURRENT_TIMESTAMP - INTERVAL '7 months'), 

(900, 0.01, 'Withdrawal', CURRENT_TIMESTAMP - INTERVAL '20 days 4 hours 10 minutes'), 
(1000, 3000.00, 'Withdrawal', CURRENT_TIMESTAMP - INTERVAL '6 hours'),

(1400, 850.00, 'Withdrawal', CURRENT_TIMESTAMP - INTERVAL '1 year'),
(1500, 2500.30, 'Deposit', CURRENT_TIMESTAMP - INTERVAL '2 years 3 days, 8 hours'); 

COMMIT; 
