#!/bin/bash

# Script to stop all electorate processes

echo "Stopping all electorate processes..."

# Kill processes on all electorate ports
for port in 5001 5002 5003 5004 5005; do
    PID=$(lsof -ti:$port)
    if [ ! -z "$PID" ]; then
        kill -9 $PID 2>/dev/null
        echo "✓ Stopped process on port $port (PID: $PID)"
    else
        echo "✗ No process found on port $port"
    fi
done

# Also kill any python processes running app.py
pkill -f "python.*app.py" 2>/dev/null

echo ""
echo "All electorate processes stopped!"
