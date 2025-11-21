#!/bin/bash

# Script to run all 5 electorate processes
# Each electorate runs on a different port

echo "Starting Election Voting System - All Electorates"
echo "=================================================="

# Kill any existing processes on these ports
for port in 5001 5002 5003 5004 5005; do
    PID=$(lsof -ti:$port)
    if [ ! -z "$PID" ]; then
        echo "Killing existing process on port $port (PID: $PID)"
        kill -9 $PID 2>/dev/null
    fi
done

# Wait a moment
sleep 1

# Start each electorate in background
echo ""
echo "Starting Electorates..."

python3 app.py 1 &
echo "✓ Electorate 1 started on http://localhost:5001"
sleep 1

python3 app.py 2 &
echo "✓ Electorate 2 started on http://localhost:5002"
sleep 1

python3 app.py 3 &
echo "✓ Electorate 3 started on http://localhost:5003"
sleep 1

python3 app.py 4 &
echo "✓ Electorate 4 started on http://localhost:5004"
sleep 1

python3 app.py 5 &
echo "✓ Electorate 5 started on http://localhost:5005"

echo ""
echo "=================================================="
echo "All electorates are running!"
echo ""
echo "Open these URLs in your browser:"
echo "  - http://localhost:5001 (Electorate 1)"
echo "  - http://localhost:5002 (Electorate 2)"
echo "  - http://localhost:5003 (Electorate 3)"
echo "  - http://localhost:5004 (Electorate 4)"
echo "  - http://localhost:5005 (Electorate 5)"
echo ""
echo "To stop all electorates, run: ./stop_all.sh"
echo "Or press Ctrl+C to stop this script"
echo "=================================================="

# Keep script running
wait
