// Initialize Socket.IO connection
const socket = io();

// Canvas and rendering setup
const canvas = document.getElementById('graphCanvas');
const ctx = canvas.getContext('2d');

// Application state
let graphData = {
    nodes: [],
    edges: [],
    startNode: null,
    endNode: null
};

let isDragging = false;
let draggedNode = null;
let dragOffset = { x: 0, y: 0 };
let selectedNode = null;
let isVisualizing = false;
let animationSpeed = 100; // milliseconds between steps

// Node colors for different states
const colors = {
    default: '#667eea',
    start: '#48bb78',
    end: '#f56565',
    visited: '#ed8936',
    path: '#667eea',
    current: '#ecc94b',
    selected: '#9f7aea'
};

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    loadGraphData();
    renderGraph();
    updateInfoPanel();
});

// Event Listeners
function initializeEventListeners() {
    // Canvas events
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('click', handleCanvasClick);
    canvas.addEventListener('contextmenu', handleRightClick);
    
    // Control panel events
    document.getElementById('calculateBtn').addEventListener('click', calculatePath);
    document.getElementById('resetBtn').addEventListener('click', resetVisualization);
    document.getElementById('clearBtn').addEventListener('click', clearGraph);
    document.getElementById('randomGraphBtn').addEventListener('click', generateRandomGraph);
    
    // Add node/edge events
    document.getElementById('addNodeBtn').addEventListener('click', addNodeFromForm);
    document.getElementById('addEdgeBtn').addEventListener('click', addEdgeFromForm);
    
    // Socket events
    socket.on('graph-data', (data) => {
        graphData = data;
        renderGraph();
        updateInfoPanel();
        updateNodeSelects();
    });
    
    socket.on('node-added', (node) => {
        graphData.nodes.push(node);
        renderGraph();
        updateInfoPanel();
        updateNodeSelects();
        showToast('Node added successfully!', 'success');
    });
    
    socket.on('edge-added', (edge) => {
        graphData.edges.push(edge);
        renderGraph();
        updateInfoPanel();
        showToast('Edge added successfully!', 'success');
    });
    
    socket.on('node-removed', (nodeId) => {
        graphData.nodes = graphData.nodes.filter(n => n.id !== nodeId);
        graphData.edges = graphData.edges.filter(e => e.from !== nodeId && e.to !== nodeId);
        renderGraph();
        updateInfoPanel();
        updateNodeSelects();
        showToast('Node removed successfully!', 'success');
    });
    
    socket.on('edge-removed', ({ from, to }) => {
        graphData.edges = graphData.edges.filter(e => !(e.from === from && e.to === to));
        renderGraph();
        updateInfoPanel();
        showToast('Edge removed successfully!', 'success');
    });
    
    socket.on('path-calculated', (data) => {
        visualizePath(data);
    });
}

// Mouse event handlers
function handleMouseDown(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const node = findNodeAtPosition(x, y);
    if (node) {
        isDragging = true;
        draggedNode = node;
        dragOffset.x = x - node.x;
        dragOffset.y = y - node.y;
        canvas.style.cursor = 'grabbing';
    }
}

function handleMouseMove(e) {
    if (isDragging && draggedNode) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        draggedNode.x = x - dragOffset.x;
        draggedNode.y = y - dragOffset.y;
        
        // Keep node within canvas bounds
        draggedNode.x = Math.max(20, Math.min(canvas.width - 20, draggedNode.x));
        draggedNode.y = Math.max(20, Math.min(canvas.height - 20, draggedNode.y));
        
        renderGraph();
    }
}

function handleMouseUp(e) {
    if (isDragging && draggedNode) {
        // Update node position on server
        updateNodePosition(draggedNode);
    }
    
    isDragging = false;
    draggedNode = null;
    canvas.style.cursor = 'crosshair';
}

function handleCanvasClick(e) {
    if (isDragging) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const clickedNode = findNodeAtPosition(x, y);
    if (clickedNode) {
        selectedNode = clickedNode;
        renderGraph();
    } else {
        // Add new node at click position
        const nodeId = prompt('Enter node ID:');
        if (nodeId && nodeId.trim()) {
            const label = prompt('Enter node label (optional):') || nodeId;
            addNode(nodeId.trim(), x, y, label);
        }
    }
}

function handleRightClick(e) {
    e.preventDefault();
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const node = findNodeAtPosition(x, y);
    if (node) {
        if (confirm(`Delete node "${node.id}"?`)) {
            deleteNode(node.id);
        }
    }
}

// Graph manipulation functions
function addNode(id, x, y, label) {
    const newNode = { id, x, y, label };
    
    fetch('/api/add-node', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(newNode)
    }).catch(error => {
        console.error('Error adding node:', error);
        showToast('Error adding node', 'error');
    });
}

function addNodeFromForm() {
    const id = document.getElementById('nodeIdInput').value.trim();
    const label = document.getElementById('nodeLabelInput').value.trim() || id;
    
    if (!id) {
        showToast('Please enter a node ID', 'warning');
        return;
    }
    
    // Generate random position within canvas
    const x = Math.random() * (canvas.width - 100) + 50;
    const y = Math.random() * (canvas.height - 100) + 50;
    
    addNode(id, x, y, label);
    
    // Clear form
    document.getElementById('nodeIdInput').value = '';
    document.getElementById('nodeLabelInput').value = '';
}

function addEdgeFromForm() {
    const from = document.getElementById('edgeFromSelect').value;
    const to = document.getElementById('edgeToSelect').value;
    const weight = parseInt(document.getElementById('edgeWeightInput').value) || 1;
    
    if (!from || !to) {
        showToast('Please select both nodes', 'warning');
        return;
    }
    
    if (from === to) {
        showToast('Cannot connect node to itself', 'warning');
        return;
    }
    
    fetch('/api/add-edge', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ from, to, weight })
    }).catch(error => {
        console.error('Error adding edge:', error);
        showToast('Error adding edge', 'error');
    });
}

function deleteNode(nodeId) {
    fetch(`/api/node/${nodeId}`, {
        method: 'DELETE'
    }).catch(error => {
        console.error('Error deleting node:', error);
        showToast('Error deleting node', 'error');
    });
}

function updateNodePosition(node) {
    fetch(`/api/node/${node.id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(node)
    }).catch(error => {
        console.error('Error updating node position:', error);
    });
}

// Path calculation and visualization
function calculatePath() {
    const algorithm = document.getElementById('algorithmSelect').value;
    const start = document.getElementById('startNodeSelect').value;
    const end = document.getElementById('endNodeSelect').value;
    
    if (!start || !end) {
        showToast('Please select start and end nodes', 'warning');
        return;
    }
    
    if (start === end) {
        showToast('Start and end nodes must be different', 'warning');
        return;
    }
    
    setStatus('Calculating path...', 'calculating');
    showLoading(true);
    
    fetch('/api/calculate-path', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ algorithm, start, end })
    })
    .then(response => response.json())
    .then(result => {
        showLoading(false);
        if (result.error) {
            showToast(result.error, 'error');
            setStatus('Error calculating path', 'error');
        } else {
            visualizePath({ algorithm, result, start, end });
            setStatus('Path calculated successfully', 'success');
        }
    })
    .catch(error => {
        showLoading(false);
        console.error('Error calculating path:', error);
        showToast('Error calculating path', 'error');
        setStatus('Error calculating path', 'error');
    });
}

function visualizePath(data) {
    const { algorithm, result, start, end } = data;
    
    if (result.path.length === 0) {
        showToast('No path found between selected nodes', 'warning');
        return;
    }
    
    isVisualizing = true;
    setStatus(`Visualizing ${algorithm} algorithm...`, 'visualizing');
    
    // Reset all nodes to default state
    graphData.nodes.forEach(node => {
        node.state = 'default';
    });
    
    // Set start and end nodes
    const startNode = graphData.nodes.find(n => n.id === start);
    const endNode = graphData.nodes.find(n => n.id === end);
    if (startNode) startNode.state = 'start';
    if (endNode) endNode.state = 'end';
    
    // Animate the visited nodes
    let visitedIndex = 0;
    const visitedInterval = setInterval(() => {
        if (visitedIndex < result.visitedOrder.length) {
            const nodeId = result.visitedOrder[visitedIndex];
            const node = graphData.nodes.find(n => n.id === nodeId);
            if (node && node.state !== 'start' && node.state !== 'end') {
                node.state = 'visited';
            }
            visitedIndex++;
            renderGraph();
        } else {
            clearInterval(visitedInterval);
            animatePath(result.path);
        }
    }, animationSpeed);
}

function animatePath(path) {
    let pathIndex = 0;
    const pathInterval = setInterval(() => {
        if (pathIndex < path.length) {
            const nodeId = path[pathIndex];
            const node = graphData.nodes.find(n => n.id === nodeId);
            if (node) {
                node.state = 'path';
            }
            pathIndex++;
            renderGraph();
        } else {
            clearInterval(pathInterval);
            isVisualizing = false;
            setStatus('Path visualization complete', 'success');
            
            // Update information panel
            document.getElementById('pathLength').textContent = 
                path.length > 0 ? `${path.length} nodes` : 'No path';
            document.getElementById('nodesVisited').textContent = 
                graphData.nodes.filter(n => n.state === 'visited').length;
        }
    }, animationSpeed * 2);
}

function resetVisualization() {
    isVisualizing = false;
    graphData.nodes.forEach(node => {
        node.state = 'default';
    });
    renderGraph();
    setStatus('Visualization reset', 'ready');
    document.getElementById('pathLength').textContent = '-';
    document.getElementById('nodesVisited').textContent = '-';
}

function clearGraph() {
    if (confirm('Are you sure you want to clear the entire graph?')) {
        graphData = { nodes: [], edges: [], startNode: null, endNode: null };
        renderGraph();
        updateInfoPanel();
        updateNodeSelects();
        setStatus('Graph cleared', 'ready');
        showToast('Graph cleared successfully', 'success');
    }
}

function generateRandomGraph() {
    const numNodes = Math.floor(Math.random() * 8) + 5; // 5-12 nodes
    const numEdges = Math.floor(Math.random() * (numNodes * 2)) + numNodes; // At least numNodes edges
    
    graphData = { nodes: [], edges: [], startNode: null, endNode: null };
    
    // Generate nodes
    for (let i = 0; i < numNodes; i++) {
        const x = Math.random() * (canvas.width - 100) + 50;
        const y = Math.random() * (canvas.height - 100) + 50;
        const id = `N${i + 1}`;
        const label = `Node ${i + 1}`;
        graphData.nodes.push({ id, x, y, label, state: 'default' });
    }
    
    // Generate edges
    const edgesAdded = new Set();
    for (let i = 0; i < numEdges; i++) {
        const fromIndex = Math.floor(Math.random() * numNodes);
        const toIndex = Math.floor(Math.random() * numNodes);
        
        if (fromIndex !== toIndex) {
            const from = graphData.nodes[fromIndex].id;
            const to = graphData.nodes[toIndex].id;
            const edgeKey = `${from}-${to}`;
            const reverseKey = `${to}-${from}`;
            
            if (!edgesAdded.has(edgeKey) && !edgesAdded.has(reverseKey)) {
                const weight = Math.floor(Math.random() * 10) + 1;
                graphData.edges.push({ from, to, weight });
                edgesAdded.add(edgeKey);
            }
        }
    }
    
    // Update server
    fetch('/api/graph', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(graphData)
    }).then(() => {
        renderGraph();
        updateInfoPanel();
        updateNodeSelects();
        setStatus('Random graph generated', 'ready');
        showToast('Random graph generated successfully', 'success');
    }).catch(error => {
        console.error('Error generating random graph:', error);
        showToast('Error generating random graph', 'error');
    });
}

// Rendering functions
function renderGraph() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw edges
    graphData.edges.forEach(edge => {
        const fromNode = graphData.nodes.find(n => n.id === edge.from);
        const toNode = graphData.nodes.find(n => n.id === edge.to);
        
        if (fromNode && toNode) {
            drawEdge(fromNode, toNode, edge.weight);
        }
    });
    
    // Draw nodes
    graphData.nodes.forEach(node => {
        drawNode(node);
    });
}

function drawNode(node) {
    const radius = 20;
    let color = colors.default;
    
    // Determine node color based on state
    switch (node.state) {
        case 'start':
            color = colors.start;
            break;
        case 'end':
            color = colors.end;
            break;
        case 'visited':
            color = colors.visited;
            break;
        case 'path':
            color = colors.path;
            break;
        case 'current':
            color = colors.current;
            break;
    }
    
    // Highlight selected node
    if (selectedNode && selectedNode.id === node.id) {
        color = colors.selected;
    }
    
    // Draw node circle
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#2d3748';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw node label
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.label || node.id, node.x, node.y);
}

function drawEdge(fromNode, toNode, weight) {
    // Calculate edge position
    const dx = toNode.x - fromNode.x;
    const dy = toNode.y - fromNode.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance === 0) return;
    
    // Normalize direction
    const nx = dx / distance;
    const ny = dy / distance;
    
    // Draw edge line
    const startX = fromNode.x + nx * 20;
    const startY = fromNode.y + ny * 20;
    const endX = toNode.x - nx * 20;
    const endY = toNode.y - ny * 20;
    
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = '#a0aec0';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw arrow
    const arrowLength = 10;
    const arrowAngle = Math.PI / 6;
    
    const angle = Math.atan2(dy, dx);
    const arrowX1 = endX - arrowLength * Math.cos(angle - arrowAngle);
    const arrowY1 = endY - arrowLength * Math.sin(angle - arrowAngle);
    const arrowX2 = endX - arrowLength * Math.cos(angle + arrowAngle);
    const arrowY2 = endY - arrowLength * Math.sin(angle + arrowAngle);
    
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(arrowX1, arrowY1);
    ctx.moveTo(endX, endY);
    ctx.lineTo(arrowX2, arrowY2);
    ctx.strokeStyle = '#a0aec0';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw weight label
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(midX - 15, midY - 10, 30, 20);
    ctx.fillStyle = '#2d3748';
    ctx.font = 'bold 10px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(weight.toString(), midX, midY);
}

// Utility functions
function findNodeAtPosition(x, y) {
    const radius = 20;
    return graphData.nodes.find(node => {
        const distance = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2);
        return distance <= radius;
    });
}

function loadGraphData() {
    fetch('/api/graph')
        .then(response => response.json())
        .then(data => {
            graphData = data;
            renderGraph();
            updateInfoPanel();
            updateNodeSelects();
        })
        .catch(error => {
            console.error('Error loading graph data:', error);
        });
}

function updateInfoPanel() {
    document.getElementById('totalNodes').textContent = graphData.nodes.length;
    document.getElementById('totalEdges').textContent = graphData.edges.length;
}

function updateNodeSelects() {
    const nodeOptions = graphData.nodes.map(node => 
        `<option value="${node.id}">${node.label || node.id}</option>`
    ).join('');
    
    const emptyOption = '<option value="">Select node</option>';
    
    document.getElementById('startNodeSelect').innerHTML = emptyOption + nodeOptions;
    document.getElementById('endNodeSelect').innerHTML = emptyOption + nodeOptions;
    document.getElementById('edgeFromSelect').innerHTML = emptyOption + nodeOptions;
    document.getElementById('edgeToSelect').innerHTML = emptyOption + nodeOptions;
}

function setStatus(message, type) {
    const statusText = document.getElementById('statusText');
    const statusIndicator = document.querySelector('.status-indicator');
    
    statusText.textContent = message;
    
    // Update indicator color based on status type
    statusIndicator.className = 'fas fa-circle status-indicator';
    switch (type) {
        case 'ready':
            statusIndicator.style.color = '#48bb78';
            break;
        case 'calculating':
        case 'visualizing':
            statusIndicator.style.color = '#ed8936';
            break;
        case 'success':
            statusIndicator.style.color = '#48bb78';
            break;
        case 'error':
            statusIndicator.style.color = '#f56565';
            break;
    }
}

function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (show) {
        overlay.classList.remove('hidden');
    } else {
        overlay.classList.add('hidden');
    }
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 3000);
}

// Handle window resize
window.addEventListener('resize', () => {
    // Adjust canvas size if needed
    const container = canvas.parentElement;
    const rect = container.getBoundingClientRect();
    
    if (rect.width < canvas.width) {
        canvas.width = rect.width - 40; // Account for padding
        renderGraph();
    }
});
