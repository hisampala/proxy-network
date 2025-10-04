# Proxy Lab Setup

This project provides HTTP and SOCKS5 proxy servers with a test client to verify functionality.

## Components

### 1. HTTP Proxy (Squid)
- **Port**: 3128
- **Authentication**: Basic Auth
  - Username: `proxyuser`
  - Password: `proxypass`
- **Features**: HTTP/HTTPS proxying with authentication

### 2. SOCKS5 Proxy (Dante)
- **Port**: 1080
- **Authentication**: Username/Password + No Auth fallback
  - Username: `proxyuser`  
  - Password: `proxypass`
- **Features**: SOCKS5 protocol support

### 3. Test Client (Bun/Node.js)
- Tests proxy connectivity
- Supports both HTTP and SOCKS5 proxies
- Shows IP address and response headers

## Quick Start

### 1. Start Proxy Servers
```bash
# Start both proxy servers
docker-compose up -d proxy-http proxy-socks5

# Check status
docker-compose ps
```

### 2. Test HTTP Proxy
```bash
# Test with environment variable
PROXY_URL="http://proxyuser:proxypass@localhost:3128" \
TARGET_URL="https://api.ipify.org?format=json" \
docker-compose run --rm client

# Or run the client service
docker-compose --profile test up client
```

### 3. Test SOCKS5 Proxy
```bash
# Test SOCKS5 proxy
PROXY_URL="socks5://proxyuser:proxypass@localhost:1080" \
TARGET_URL="https://api.ipify.org?format=json" \
docker-compose run --rm client
```

### 4. Manual Testing

#### HTTP Proxy with curl:
```bash
# Test HTTP proxy
curl -x http://proxyuser:proxypass@localhost:3128 https://api.ipify.org?format=json

# Test with verbose output
curl -v -x http://proxyuser:proxypass@localhost:3128 https://httpbin.org/ip
```

#### SOCKS5 Proxy with curl:
```bash
# Test SOCKS5 proxy
curl --socks5 proxyuser:proxypass@localhost:1080 https://api.ipify.org?format=json

# Test with verbose output  
curl -v --socks5 proxyuser:proxypass@localhost:1080 https://httpbin.org/ip
```

## Configuration

### HTTP Proxy Settings
- Configuration file: `proxy-http/squid.conf`
- Authentication file: `/etc/squid/passwd` (created automatically)
- Logs: Container stdout/stderr

### SOCKS5 Proxy Settings  
- Configuration file: `proxy-socks5/danted.conf`
- Authentication: System users (created in Dockerfile)
- Logs: `/var/log/danted.log`

### Client Settings
Environment variables:
- `PROXY_URL`: Proxy URL (http://user:pass@host:port or socks5://user:pass@host:port)
- `TARGET_URL`: URL to test (default: https://api.ipify.org?format=json)

## Troubleshooting

### 1. Check Container Health
```bash
# Check all services
docker-compose ps

# Check logs
docker-compose logs proxy-http
docker-compose logs proxy-socks5
docker-compose logs client
```

### 2. Test Connectivity
```bash
# Test if ports are open
nc -zv localhost 3128  # HTTP proxy
nc -zv localhost 1080  # SOCKS5 proxy

# Test from another container
docker run --rm --network proxy_default alpine nc -zv proxy-http 3128
docker run --rm --network proxy_default alpine nc -zv proxy-socks5 1080
```

### 3. Authentication Issues
```bash
# Verify credentials for HTTP proxy
docker exec proxy-http cat /etc/squid/passwd

# Test without authentication (should fail)
curl -x http://localhost:3128 https://api.ipify.org?format=json
```

### 4. DNS Issues
If you get DNS resolution errors:
```bash
# Check DNS in container
docker exec proxy-http nslookup google.com
docker exec proxy-socks5 nslookup google.com
```

### 5. Rebuild Everything
```bash
# Clean rebuild
docker-compose down
docker-compose build --no-cache
docker-compose up -d proxy-http proxy-socks5
```

## Security Notes

⚠️ **For Development Only**: 
- Default credentials are hardcoded
- No SSL/TLS encryption for proxy authentication  
- Logs may contain sensitive information

For production use:
1. Change default credentials
2. Use environment variables for secrets
3. Enable SSL/TLS
4. Restrict access by IP/network
5. Set up proper logging and monitoring

## Architecture

```
┌─────────────┐    ┌─────────────────┐    ┌──────────────┐
│   Client    │───▶│  HTTP Proxy     │───▶│   Internet   │
│  (Bun/TS)   │    │   (Squid)       │    │              │
└─────────────┘    │   Port 3128     │    └──────────────┘
       │           └─────────────────┘
       │           ┌─────────────────┐
       └──────────▶│  SOCKS5 Proxy   │
                   │   (Dante)       │
                   │   Port 1080     │
                   └─────────────────┘
```

The client can use either proxy type to make outbound requests, demonstrating different proxy protocols and authentication methods.