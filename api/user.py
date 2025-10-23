from http.server import BaseHTTPRequestHandler
import json
import urllib.request
import urllib.parse
import urllib.error
from urllib.parse import urlparse, parse_qs

class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        parsed_path = urlparse(self.path)
        query_params = parse_qs(parsed_path.query)
        username = query_params.get('username', [None])[0]
        
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
        
        if not username:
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
            
            self.wfile.write(json.dumps(user_data).encode())
            
        except urllib.error.HTTPError as e:
            self.wfile.write(json.dumps({'error': 'User not found'}).encode())
        except Exception as e:
            self.wfile.write(json.dumps({'error': str(e)}).encode())
