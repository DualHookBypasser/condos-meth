from http.server import HTTPServer, SimpleHTTPRequestHandler
import json
import urllib.request
import urllib.parse
import urllib.error
from urllib.parse import urlparse, parse_qs

class RobloxProxyHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        SimpleHTTPRequestHandler.end_headers(self)
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()
    
    def do_GET(self):
        parsed_path = urlparse(self.path)
        
        if parsed_path.path == '/api/user':
            query_params = parse_qs(parsed_path.query)
            username = query_params.get('username', [None])[0]
            
            if not username:
                self.send_response(400)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'error': 'Username required'}).encode())
                return
            
            try:
                user_url = f'https://api.roblox.com/users/get-by-username?username={urllib.parse.quote(username)}'
                with urllib.request.urlopen(user_url, timeout=10) as response:
                    user_data = json.loads(response.read().decode())
                
                if 'Id' in user_data:
                    user_id = user_data['Id']
                    
                    try:
                        details_url = f'https://users.roblox.com/v1/users/{user_id}'
                        with urllib.request.urlopen(details_url, timeout=10) as details_response:
                            details_data = json.loads(details_response.read().decode())
                            user_data['displayName'] = details_data.get('displayName', user_data.get('Username', username))
                            user_data['created'] = details_data.get('created', '')
                    except:
                        pass
                    
                    user_data['profilePicUrl'] = f'https://www.roblox.com/headshot-thumbnail/image?userId={user_id}&width=150&height=150&format=png'
                
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps(user_data).encode())
                
            except urllib.error.HTTPError as e:
                self.send_response(404)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'error': 'User not found'}).encode())
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'error': str(e)}).encode())
        else:
            super().do_GET()

if __name__ == '__main__':
    server = HTTPServer(('0.0.0.0', 5000), RobloxProxyHandler)
    print('Server running on port 5000...')
    server.serve_forever()
