#!/bin/bash
# Initialize MongoDB Replica Set
sleep 10
mongosh --host mongodb:27017 -u $MONGO_ROOT_USER -p $MONGO_ROOT_PASS --eval "rs.initiate({ _id: 'rs0', members: [ { _id: 0, host: 'mongodb:27017' } ] })"
