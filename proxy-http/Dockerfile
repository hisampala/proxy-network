FROM ubuntu/squid:latest

# Install apache2-utils for htpasswd
USER root
RUN apt-get update && apt-get install -y apache2-utils netcat-openbsd \
    && rm -rf /var/lib/apt/lists/*

# Create auth file
RUN htpasswd -bc /etc/squid/passwd proxyuser proxypass

# Copy config
COPY squid.conf /etc/squid/squid.conf

# Set permissions
RUN chown proxy:proxy /etc/squid/passwd \
    && chmod 600 /etc/squid/passwd

EXPOSE 3128

# Start squid
CMD ["squid", "-f", "/etc/squid/squid.conf", "-NYCd", "1"]
