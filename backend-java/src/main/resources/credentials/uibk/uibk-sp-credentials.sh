#!/bin/sh

CERT=sp-wiki-certificate.crt
KEY=sp-wiki-private.key
CN=api.wiki.binaryibk.at

if [ -f "$CERT" ] && [ -f "$KEY" ]; then
	echo "$CERT and $KEY already exists."
else
	echo "$CERT and $KEY does not exist ...\n"
	openssl req  -nodes -newkey rsa:2048 -keyout "$KEY" -x509 -days 7300 -out "$CERT" -subj "/CN=$CN"
fi
