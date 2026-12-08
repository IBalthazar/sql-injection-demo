# SQL-Injection-Demo

### **Project Setup**

For our backend database, we used PostgreSQL to store all the mock user information for our application. We also made a react and tailwind CSS frontend with an express backend. The site itself has a login page, then a home page to view checking and savings accounts. You can also transfer internally and externally. 

**How to set it up yourself:**

To set up the mock bank website, first initialize postgres by running sudo \-u postgres psql. Create the database using the information in the .env file. The database is created and populated via two SQL files. db.sq creates the database, and populate.sql populates the database with mock user data. Once the database has been properly initialized, run “npm run dev” to launch the website at localhost port 3000\.

Example credentials for easy login: Username: [LKnope@gmail.com](mailto:LKnope@gmail.com), Password: password123

\*If there are issues with logging in ensure there is a .env file within the root directory.  
Example .env:

DB\_HOST=localhost  
DB\_PORT=5432  
DB\_USER=postgres  
DB\_PASSWORD=postgres  
DB\_NAME=postgres  
SESSION\_SECRET=randomly generated

Also within your package.json file ensure your run dev script also calls the env as well as the backend server. It should look like this:   "dev": "nodemon \--env-file=.env backend/server.js"

### **Security Problem** 

The problem we investigated is SQL injection, which occurs when user input is directly used in an SQL query for an application. In our case, the application is a mock banking website. We had 2 unsecure endpoints (login and search), which did not properly parameterize inputs. The search endpoint additionally did not follow the principle of least privilege, since we were able to get data from the customers tables with our UNION attack, when it should have been isolated to data on the transactions table, which is less sensitive.

### **Attack** 

We ran several attacks on our website, showing the various consequences that SQL injections have on a vulnerable application. The first attack we ran was showing how a bad actor can use SQL injection to log in to someone's account by only knowing their email. The second and third attacks demonstrate how a bad actor, once logged in, can get sensitive information that they were not meant to see by running an SQL injection attack that displays data from a search. 

**Attack 1 Injection (login):**   
APerkins@gmail.com' \-- (works with any email that is on the system)

**Attack 2 Injection (search):**  

' or 1=1--  
%' UNION SELECT null,null,null,email\|\|' '\|\|password,null FROM customer \--

### **Defense: What mitigation or defense did you implement or evaluate?**

For our defense of the application we parameterized user queries from both the login page as well as within the transaction search. Essentially our site retrieves input directly from the user through the URL query string on the search endpoint and through the login form on the login endpoint and that arbitrary input is inserted directly into a SQL query potentially allowing an attacker to manipulate the structure of the SQL query. But parameterization of the queries provides a placeholder for the user’s input which passes the parameters separately into the database instead of concatenating them into the query. This essentially prevents the user’s input from being treated as executable SQL code.

All the fixed endpoints with the proper defense are on the branch “SQL-Defense”. The vulnerable ones are on main.

### **Findings: What did you learn, and how effective was the defense?**

Treating all input as data rather than inserting the user input into the query was a very effective defense against the attack, and we learned that the attack is easy to avoid but implementing protection against it can also be easy to forget, especially for complex web applications. SQL injections can be especially dangerous since they are so easy to implement(a query like “' or 1=1--” shows all the transactions on the site for example) and the attack surface for SQL injection is also massive since almost every field of a site can be affected. Also although we were able to defend against SQL injections there are still major security concerns within our application. One of these concerns is the fact that passwords are in fact stored in plaintext instead of being hashed. Therefore if our database was ever compromised every account and user could be compromised as well due to the exposed credentials. An attacker acquiring these credentials could also use them in credential stuffing attacks especially due to the fact that many people tend to reuse passwords across different applications. Another issue is how weak our passwords are and the fact that the site does not have any protections against brute-forcing which will allow several account passwords to be cracked easily thus compromising accounts even without an actual data breach.

