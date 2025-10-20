// Data storage and initialization
let teams = JSON.parse(localStorage.getItem('teams')) || [];
let members = JSON.parse(localStorage.getItem('members')) || [];
let editingTeamId = null;
let editingMemberId = null;

// Initialize application
function initializeApp() {
    if (teams.length === 0) {
        // Add some sample data for demonstration
        teams = [
            { id: 1, name: 'Development Team', description: 'Responsible for product development' },
            { id: 2, name: 'Design Team', description: 'Handles UI/UX design and branding' },
            { id: 3, name: 'Marketing Team', description: 'Manages marketing and communications' }
        ];
        localStorage.setItem('teams', JSON.stringify(teams));
    }
    
    if (members.length === 0) {
        members = [
            { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Developer', teamId: 1, status: 'Available' },
            { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'UI Designer', teamId: 2, status: 'Busy' },
            { id: 3, name: 'Mike Johnson', email: 'mike@example.com', role: 'Product Manager', teamId: 1, status: 'Available' },
            { id: 4, name: 'Sarah Williams', email: 'sarah@example.com', role: 'Marketing Specialist', teamId: 3, status: 'On Leave' }
        ];
        localStorage.setItem('members', JSON.stringify(members));
    }
}

// Theme functionality
function initializeTheme() {
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
        
        // Check for saved theme
        if (localStorage.getItem('darkMode') === 'enabled') {
            document.body.classList.add('dark-mode');
            themeToggle.textContent = '☀️';
        }
    }
}

function toggleTheme() {
    const themeToggle = document.querySelector('.theme-toggle');
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('darkMode', 'enabled');
        themeToggle.textContent = '☀️';
    } else {
        localStorage.setItem('darkMode', 'disabled');
        themeToggle.textContent = '🌙';
    }
}

// Admin page functionality
function initializeAdminPage() {
    initializeApp();
    renderTeamsTable();
    renderMembersTable();
    populateTeamSelects();
    
    // Event Listeners
    const teamForm = document.getElementById('teamForm');
    const memberForm = document.getElementById('memberForm');
    const memberSearch = document.getElementById('memberSearch');
    const teamFilter = document.getElementById('teamFilter');
    const exportBtn = document.getElementById('exportBtn');
    
    if (teamForm) teamForm.addEventListener('submit', handleTeamSubmit);
    if (memberForm) memberForm.addEventListener('submit', handleMemberSubmit);
    if (memberSearch) memberSearch.addEventListener('input', renderMembersTable);
    if (teamFilter) teamFilter.addEventListener('change', renderMembersTable);
    if (exportBtn) exportBtn.addEventListener('click', exportToCSV);
    
    // Set up cancel buttons
    const teamCancelBtn = document.getElementById('teamCancelBtn');
    const memberCancelBtn = document.getElementById('memberCancelBtn');
    
    if (teamCancelBtn) teamCancelBtn.addEventListener('click', cancelTeamEdit);
    if (memberCancelBtn) memberCancelBtn.addEventListener('click', cancelMemberEdit);
}

// Team page functionality
function initializeTeamPage() {
    initializeApp();
    renderTeamList();
}

// Team management functions
function handleTeamSubmit(e) {
    e.preventDefault();
    
    const teamName = document.getElementById('teamName').value;
    const teamDescription = document.getElementById('teamDescription').value;
    
    if (editingTeamId) {
        // Update existing team
        const teamIndex = teams.findIndex(team => team.id === editingTeamId);
        if (teamIndex !== -1) {
            teams[teamIndex].name = teamName;
            teams[teamIndex].description = teamDescription;
        }
        editingTeamId = null;
        document.getElementById('teamSubmitBtn').textContent = 'Add Team';
        document.getElementById('teamCancelBtn').classList.add('hidden');
    } else {
        // Add new team
        const newTeam = {
            id: Date.now(), // Simple ID generation
            name: teamName,
            description: teamDescription
        };
        teams.push(newTeam);
    }
    
    localStorage.setItem('teams', JSON.stringify(teams));
    document.getElementById('teamForm').reset();
    renderTeamsTable();
    populateTeamSelects();
}

function editTeam(id) {
    const team = teams.find(team => team.id === id);
    if (team) {
        document.getElementById('teamId').value = team.id;
        document.getElementById('teamName').value = team.name;
        document.getElementById('teamDescription').value = team.description;
        
        editingTeamId = id;
        document.getElementById('teamSubmitBtn').textContent = 'Update Team';
        document.getElementById('teamCancelBtn').classList.remove('hidden');
    }
}

function deleteTeam(id) {
    if (confirm('Are you sure you want to delete this team? This will also remove all members from this team.')) {
        // Remove team
        teams = teams.filter(team => team.id !== id);
        
        // Remove members from this team
        members = members.filter(member => member.teamId !== id);
        
        localStorage.setItem('teams', JSON.stringify(teams));
        localStorage.setItem('members', JSON.stringify(members));
        renderTeamsTable();
        renderMembersTable();
        populateTeamSelects();
    }
}

function cancelTeamEdit() {
    document.getElementById('teamForm').reset();
    editingTeamId = null;
    document.getElementById('teamSubmitBtn').textContent = 'Add Team';
    document.getElementById('teamCancelBtn').classList.add('hidden');
}

// Member management functions
function handleMemberSubmit(e) {
    e.preventDefault();
    
    const memberName = document.getElementById('memberName').value;
    const memberEmail = document.getElementById('memberEmail').value;
    const memberRole = document.getElementById('memberRole').value;
    const memberTeam = document.getElementById('memberTeam').value;
    
    if (editingMemberId) {
        // Update existing member
        const memberIndex = members.findIndex(member => member.id === editingMemberId);
        if (memberIndex !== -1) {
            members[memberIndex].name = memberName;
            members[memberIndex].email = memberEmail;
            members[memberIndex].role = memberRole;
            members[memberIndex].teamId = parseInt(memberTeam);
        }
        editingMemberId = null;
        document.getElementById('memberSubmitBtn').textContent = 'Add Member';
        document.getElementById('memberCancelBtn').classList.add('hidden');
    } else {
        // Add new member
        const newMember = {
            id: Date.now(), // Simple ID generation
            name: memberName,
            email: memberEmail,
            role: memberRole,
            teamId: parseInt(memberTeam),
            status: 'Available' // Default status
        };
        members.push(newMember);
    }
    
    localStorage.setItem('members', JSON.stringify(members));
    document.getElementById('memberForm').reset();
    renderMembersTable();
    renderTeamsTable();
}

function editMember(id) {
    const member = members.find(member => member.id === id);
    if (member) {
        document.getElementById('memberId').value = member.id;
        document.getElementById('memberName').value = member.name;
        document.getElementById('memberEmail').value = member.email;
        document.getElementById('memberRole').value = member.role;
        document.getElementById('memberTeam').value = member.teamId;
        
        editingMemberId = id;
        document.getElementById('memberSubmitBtn').textContent = 'Update Member';
        document.getElementById('memberCancelBtn').classList.remove('hidden');
    }
}

function deleteMember(id) {
    if (confirm('Are you sure you want to delete this member?')) {
        members = members.filter(member => member.id !== id);
        localStorage.setItem('members', JSON.stringify(members));
        renderMembersTable();
        renderTeamsTable();
    }
}

function cancelMemberEdit() {
    document.getElementById('memberForm').reset();
    editingMemberId = null;
    document.getElementById('memberSubmitBtn').textContent = 'Add Member';
    document.getElementById('memberCancelBtn').classList.add('hidden');
}

// Render functions
function renderTeamsTable() {
    const teamsTableBody = document.getElementById('teamsTableBody');
    if (!teamsTableBody) return;
    
    teamsTableBody.innerHTML = '';
    
    teams.forEach(team => {
        const memberCount = members.filter(member => member.teamId === team.id).length;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${team.name}</td>
            <td>${team.description}</td>
            <td>${memberCount}</td>
            <td class="actions">
                <button class="btn" onclick="editTeam(${team.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteTeam(${team.id})">Delete</button>
            </td>
        `;
        teamsTableBody.appendChild(row);
    });
}

function renderMembersTable() {
    const membersTableBody = document.getElementById('membersTableBody');
    if (!membersTableBody) return;
    
    membersTableBody.innerHTML = '';
    
    const searchTerm = document.getElementById('memberSearch').value.toLowerCase();
    const selectedTeam = document.getElementById('teamFilter').value;
    
    const filteredMembers = members.filter(member => {
        const matchesSearch = member.name.toLowerCase().includes(searchTerm) || 
                             member.role.toLowerCase().includes(searchTerm);
        const matchesTeam = !selectedTeam || member.teamId === parseInt(selectedTeam);
        
        return matchesSearch && matchesTeam;
    });
    
    filteredMembers.forEach(member => {
        const team = teams.find(t => t.id === member.teamId);
        const teamName = team ? team.name : 'Unknown Team';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${member.name}</td>
            <td>${member.email}</td>
            <td>${member.role}</td>
            <td>${teamName}</td>
            <td class="actions">
                <button class="btn" onclick="editMember(${member.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteMember(${member.id})">Delete</button>
            </td>
        `;
        membersTableBody.appendChild(row);
    });
}

function renderTeamList() {
    const teamList = document.getElementById('teamList');
    if (!teamList) return;
    
    teamList.innerHTML = '';
    
    teams.forEach(team => {
        const teamMembers = members.filter(member => member.teamId === team.id);
        
        const teamCard = document.createElement('div');
        teamCard.className = 'card team-card';
        teamCard.innerHTML = `
            <h3>${team.name}</h3>
            <p>${team.description}</p>
            <p><strong>Members:</strong> ${teamMembers.length}</p>
        `;
        teamCard.addEventListener('click', () => showTeamDetails(team.id));
        
        teamList.appendChild(teamCard);
    });
}

function showTeamDetails(teamId) {
    const team = teams.find(t => t.id === teamId);
    if (!team) return;
    
    document.getElementById('detailTeamName').textContent = team.name;
    document.getElementById('detailTeamDescription').textContent = team.description;
    
    // Render team members
    const teamMembersTableBody = document.getElementById('teamMembersTableBody');
    teamMembersTableBody.innerHTML = '';
    const teamMembers = members.filter(member => member.teamId === teamId);
    
    teamMembers.forEach(member => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${member.name}</td>
            <td>${member.email}</td>
            <td>${member.role}</td>
            <td>
                <select onchange="updateMemberStatus(${member.id}, this.value)" class="member-status-select">
                    <option value="Available" ${member.status === 'Available' ? 'selected' : ''}>Available</option>
                    <option value="Busy" ${member.status === 'Busy' ? 'selected' : ''}>Busy</option>
                    <option value="On Leave" ${member.status === 'On Leave' ? 'selected' : ''}>On Leave</option>
                </select>
                <span class="member-status status-${member.status.toLowerCase().replace(' ', '-')}">${member.status}</span>
            </td>
        `;
        teamMembersTableBody.appendChild(row);
    });
    
    document.getElementById('teamDetails').classList.remove('hidden');
    document.getElementById('teamList').parentElement.classList.add('hidden');
}

function hideTeamDetails() {
    document.getElementById('teamDetails').classList.add('hidden');
    document.getElementById('teamList').parentElement.classList.remove('hidden');
}

function updateMemberStatus(memberId, status) {
    const memberIndex = members.findIndex(member => member.id === memberId);
    if (memberIndex !== -1) {
        members[memberIndex].status = status;
        localStorage.setItem('members', JSON.stringify(members));
        
        // Update the status display
        const statusElement = document.querySelector(`select[onchange="updateMemberStatus(${memberId}, this.value)"]`).nextElementSibling;
        statusElement.textContent = status;
        statusElement.className = `member-status status-${status.toLowerCase().replace(' ', '-')}`;
    }
}

// Utility functions
function populateTeamSelects() {
    const teamSelect = document.getElementById('memberTeam');
    const teamFilter = document.getElementById('teamFilter');
    
    if (teamSelect) {
        teamSelect.innerHTML = '<option value="">Select a team</option>';
    }
    if (teamFilter) {
        teamFilter.innerHTML = '<option value="">All Teams</option>';
    }
    
    // Add teams to selects
    teams.forEach(team => {
        if (teamSelect) {
            const option1 = document.createElement('option');
            option1.value = team.id;
            option1.textContent = team.name;
            teamSelect.appendChild(option1);
        }
        
        if (teamFilter) {
            const option2 = document.createElement('option');
            option2.value = team.id;
            option2.textContent = team.name;
            teamFilter.appendChild(option2);
        }
    });
}

function exportToCSV() {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Teams CSV
    csvContent += "Teams\n";
    csvContent += "Name,Description,Member Count\n";
    teams.forEach(team => {
        const memberCount = members.filter(member => member.teamId === team.id).length;
        csvContent += `"${team.name}","${team.description}",${memberCount}\n`;
    });
    
    csvContent += "\nMembers\n";
    csvContent += "Name,Email,Role,Team,Status\n";
    members.forEach(member => {
        const team = teams.find(t => t.id === member.teamId);
        const teamName = team ? team.name : 'Unknown Team';
        csvContent += `"${member.name}","${member.email}","${member.role}","${teamName}","${member.status}"\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "team_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}