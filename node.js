//modules imported
const http = require('http');
const fs = require('fs');
const querystring = require('querystring');

const port = 3000;


// Create the server
const server = http.createServer((req, res) => 
    {
         // Handle  request for homepage
        if (req.method === 'GET' && req.url === '/') 
            {
                const html = fs.readFileSync('protectaccess.html', 'utf8');
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(html);
            }
        //  GET request for CSS 
        if (req.method === 'GET' && req.url === '/style.css') 
            {
                const css = fs.readFileSync('style.css', 'utf8');
                res.writeHead(200, { 'Content-Type': 'text/css' });
                res.end(css);
            }
        // Handle request after submission
        if (req.method === 'POST' && req.url === '/protectaccess') 
            {
                let body = '';
                req.on('data', chunk => 
                    {
                        body += chunk.toString();
                    });

                req.on('end', () => 
                    {
                        const data = querystring.parse(body);

                        //USER INPUT
                        const name = data.name;
                        const password = data.pw;
                        const id = data.IDnumber;

                         //name verification
                        const validName = name.trim() !== '' && !/^\d+$/.test(name);

                        //Password verification
                        const validPassword =/^.{10,}$/.test(password) && /[A-Za-z]/.test(password) && /\d/.test(password);
                        
                        //Removal of dashe/dots
                        const cleanedID = id.replace(/[-.]/g, '');

                        //validID verification
                        const validID =/^\d{12}$/.test(cleanedID) && !/\./.test(id) && /^[0-9-]+$/.test(id);
                        const isValid = validName && validPassword && validID;
                        
                        // Mask password 
                        const maskedPassword = '*'.repeat(password.length);

                        // output
                        let heading = '';
                        let color = '';

                        if (isValid) 
                            {
                                heading = 'Successful';
                                color = 'green';
                            } 
                        else 
                            {
                                heading = 'Access Denied Invalid Data';
                                color = 'red';
                            }
                        //results
                        const result = `${name}, ${maskedPassword}, ${cleanedID}`;
                        fs.writeFileSync('accessresults.txt', result);
                        const accessResults = fs.readFileSync('accessresults.txt', 'utf8');

                        //RESPONSE 
                        res.writeHead(200, { 'Content-Type': 'text/html' });

                        res.end(`
                                <!DOCTYPE html>
                                <html>
                                <head>
                                    <title>Access Results</title>
                                </head>
                                <body>
                                    <h1 style="color: ${color};">${heading}</h1>
                                    <p>${accessResults}</p>
                                </body>
                                </html>
           `);
        });
    }
});
// port
server.listen(port, () => {
    console.log('Server running on http://localhost:3000');

});
