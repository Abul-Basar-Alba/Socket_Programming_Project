// Global variables
let electorateId = null;
let hasVoted = false;
let updateInterval = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadElectorateInfo();
    startStatusUpdates();
});

// Load electorate information
async function loadElectorateInfo() {
    try {
        const response = await fetch('/api/info');
        const data = await response.json();
        
        electorateId = data.electorate_id;
        document.getElementById('electorateId').textContent = data.electorate_id;
        document.getElementById('multicastGroup').textContent = data.multicast_group;
        document.getElementById('multicastPort').textContent = data.multicast_port;
    } catch (error) {
        console.error('Error loading electorate info:', error);
        showMessage('Error loading electorate information', 'error');
    }
}

// Start periodic status updates
function startStatusUpdates() {
    updateStatus();
    updateInterval = setInterval(updateStatus, 2000); // Update every 2 seconds
}

// Update voting status
async function updateStatus() {
    try {
        const response = await fetch('/api/status');
        const status = await response.json();
        
        hasVoted = status.has_voted;
        
        // Update status display
        const statusBadge = document.getElementById('votingStatus');
        if (status.has_voted) {
            statusBadge.textContent = 'Voted';
            statusBadge.className = 'status-badge voted';
            document.getElementById('myVote').textContent = `Candidate ${status.my_vote}`;
            
            // Disable voting buttons
            document.getElementById('btnVoteA').disabled = true;
            document.getElementById('btnVoteB').disabled = true;
        } else {
            statusBadge.textContent = 'Not Voted';
            statusBadge.className = 'status-badge pending';
        }
        
        document.getElementById('votesReceived').textContent = `${status.votes_received}/5`;
        
        // Update results if voted
        if (status.has_voted) {
            updateResults();
        }
    } catch (error) {
        console.error('Error updating status:', error);
    }
}

// Cast vote for a candidate
async function castVote(candidate) {
    if (hasVoted) {
        showMessage('You have already voted!', 'error');
        return;
    }
    
    // Disable buttons to prevent double voting
    document.getElementById('btnVoteA').disabled = true;
    document.getElementById('btnVoteB').disabled = true;
    
    try {
        const response = await fetch('/api/vote', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ vote: candidate })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage(`Vote cast successfully for Candidate ${candidate}!`, 'success');
            hasVoted = true;
            
            // Update status immediately
            setTimeout(updateStatus, 500);
        } else {
            showMessage(result.message, 'error');
            
            // Re-enable buttons if vote failed
            if (!hasVoted) {
                document.getElementById('btnVoteA').disabled = false;
                document.getElementById('btnVoteB').disabled = false;
            }
        }
    } catch (error) {
        console.error('Error casting vote:', error);
        showMessage('Error casting vote. Please try again.', 'error');
        
        // Re-enable buttons if request failed
        if (!hasVoted) {
            document.getElementById('btnVoteA').disabled = false;
            document.getElementById('btnVoteB').disabled = false;
        }
    }
}

// Update results display
async function updateResults() {
    try {
        const response = await fetch('/api/results');
        const results = await response.json();
        
        if (!results.ready) {
            return;
        }
        
        // Show results section
        document.getElementById('resultsSection').style.display = 'block';
        
        // Update vote counts
        document.getElementById('votesA').textContent = results.votes_for_a;
        document.getElementById('votesB').textContent = results.votes_for_b;
        
        // Show winner if all votes received
        if (results.all_votes_received && results.winner) {
            const winnerSection = document.getElementById('winnerSection');
            const winnerName = document.getElementById('winnerName');
            
            if (results.winner === 'TIE') {
                winnerName.textContent = "It's a Tie!";
            } else {
                winnerName.textContent = `Candidate ${results.winner}`;
            }
            
            winnerSection.style.display = 'block';
        }
        
        // Update vote details table
        updateVoteTable(results.received_votes);
        
    } catch (error) {
        console.error('Error updating results:', error);
    }
}

// Update vote details table
function updateVoteTable(votes) {
    const tbody = document.getElementById('voteTableBody');
    tbody.innerHTML = '';
    
    // Sort by electorate ID
    const sortedVotes = Object.entries(votes).sort((a, b) => a[0] - b[0]);
    
    sortedVotes.forEach(([id, vote]) => {
        const row = document.createElement('tr');
        
        // Highlight own vote
        if (parseInt(id) === electorateId) {
            row.className = 'my-vote';
        }
        
        row.innerHTML = `
            <td>Electorate ${id} ${parseInt(id) === electorateId ? '(You)' : ''}</td>
            <td>Candidate ${vote}</td>
        `;
        
        tbody.appendChild(row);
    });
}

// Show message to user
function showMessage(text, type) {
    const messageDiv = document.getElementById('voteMessage');
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    
    // Hide message after 5 seconds
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    if (updateInterval) {
        clearInterval(updateInterval);
    }
});
