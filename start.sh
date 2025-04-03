#!/bin/bash
npm start &  # Next.js szerver indítása
node socketserver.js  # Socket szerver indítása
wait  # Várakozás a háttérfolyamatokra