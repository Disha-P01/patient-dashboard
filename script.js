// API Configuration
const API_URL = 'https://fedskillstest.coalitiontechnologies.workers.dev';
const USERNAME = 'coalition';
const PASSWORD = 'skills-test';

// DOM Elements
const loadingOverlay = document.getElementById('loadingOverlay');

// Format date for display
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Format month/year for display
function formatMonthYear(month, year) {
    return `${month} ${year}`;
}

// Create blood pressure chart
function createBloodPressureChart(diagnosisHistory) {
    const ctx = document.getElementById('bloodPressureChart').getContext('2d');

    // Extract labels and data
    const labels = diagnosisHistory.map(item =>
        formatMonthYear(item.month, item.year)
    );

    const systolicData = diagnosisHistory.map(item =>
        item.blood_pressure.systolic.value
    );

    const diastolicData = diagnosisHistory.map(item =>
        item.blood_pressure.diastolic.value
    );

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Systolic',
                    data: systolicData,
                    borderColor: '#3182ce',
                    backgroundColor: 'rgba(49, 130, 206, 0.1)',
                    tension: 0.3,
                    fill: false
                },
                {
                    label: 'Diastolic',
                    data: diastolicData,
                    borderColor: '#e53e3e',
                    backgroundColor: 'rgba(229, 62, 62, 0.1)',
                    tension: 0.3,
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: false,
                    title: {
                        display: true,
                        text: 'mmHg'
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Month/Year'
                    },
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            label += context.parsed.y;
                            return label;
                        }
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}

// Populate patient data
function populatePatientData(patient) {
    document.getElementById('patient-name').textContent = patient.name;
    document.getElementById('patient-gender-age').textContent =
        `${patient.gender}, ${patient.age} years`;
    document.getElementById('patient-avatar').src = patient.profile_picture;
    document.getElementById('patient-dob').textContent =
        formatDate(patient.date_of_birth);
    document.getElementById('patient-phone').textContent = patient.phone_number;
    document.getElementById('patient-emergency').textContent = patient.emergency_contact;
    document.getElementById('patient-insurance').textContent = patient.insurance_type;

    // Set last visit and next appointment
    document.getElementById('last-visit').textContent = 'Jun 15, 2025';
    document.getElementById('next-appt').textContent = 'Jul 20, 2025';

    // Populate diagnosis history
    const diagnosisHistory = document.getElementById('diagnosis-history');
    patient.diagnosis_history.forEach(item => {
        const row = document.createElement('tr');
        const date = formatMonthYear(item.month, item.year);

        row.innerHTML = `
            <td>${date}</td>
            <td>${item.blood_pressure.systolic.levels} Blood Pressure</td>
            <td><span class="status-badge status-critical">Active</span></td>
            <td>Dr. Smith</td>
        `;
        diagnosisHistory.appendChild(row);
    });

    // Populate lab results
    const labResults = document.getElementById('lab-results');
    patient.lab_results.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item}</td>
            <td>Normal</td>
            <td>Normal range</td>
            <td><span class="status-badge status-completed">Completed</span></td>
            <td>${formatDate('2025-06-10')}</td>
        `;
        labResults.appendChild(row);
    });

    // Create blood pressure chart
    createBloodPressureChart(patient.diagnosis_history);
}

// Fetch patient data from API
async function fetchPatientData() {
    try {
        // Show loading overlay
        loadingOverlay.style.display = 'flex';

        // Create basic auth header
        const authHeader = 'Basic ' + btoa(`${USERNAME}:${PASSWORD}`);

        // Make API request
        const response = await fetch(API_URL, {
            method: 'GET',
            headers: {
                'Authorization': authHeader
            }
        });

        if (!response.ok) {
            throw new Error(`API request failed with status ${response.status}`);
        }

        const data = await response.json();

        // Find Jessica Taylor in the data
        const jessica = data.find(patient =>
            patient.name === "Jessica Taylor"
        );

        if (jessica) {
            populatePatientData(jessica);
        } else {
            throw new Error('Jessica Taylor not found in API response');
        }
    } catch (error) {
        console.error('Error fetching patient data:', error);
        alert('Failed to load patient data. Using sample data instead.');

        // Use sample data as fallback
        const sampleData = {
            name: "Jessica Taylor",
            gender: "Female",
            age: 28,
            profile_picture: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=200&h=200&q=80",
            date_of_birth: "1996-08-23",
            phone_number: "(415) 555-1234",
            emergency_contact: "(415) 555-5678",
            insurance_type: "Sunrise Health Assurance",
            diagnosis_history: [
                {
                    month: "March",
                    year: 2024,
                    blood_pressure: {
                        systolic: { value: 160, levels: "Higher than Average" },
                        diastolic: { value: 78, levels: "Lower than Average" }
                    }
                },
                {
                    month: "April",
                    year: 2024,
                    blood_pressure: {
                        systolic: { value: 158, levels: "Higher than Average" },
                        diastolic: { value: 79, levels: "Lower than Average" }
                    }
                },
                {
                    month: "May",
                    year: 2024,
                    blood_pressure: {
                        systolic: { value: 162, levels: "Higher than Average" },
                        diastolic: { value: 80, levels: "Normal" }
                    }
                },
                {
                    month: "June",
                    year: 2024,
                    blood_pressure: {
                        systolic: { value: 155, levels: "Higher than Average" },
                        diastolic: { value: 82, levels: "Normal" }
                    }
                },
                {
                    month: "July",
                    year: 2024,
                    blood_pressure: {
                        systolic: { value: 150, levels: "Higher than Average" },
                        diastolic: { value: 84, levels: "Normal" }
                    }
                },
                {
                    month: "August",
                    year: 2024,
                    blood_pressure: {
                        systolic: { value: 148, levels: "Higher than Average" },
                        diastolic: { value: 85, levels: "Normal" }
                    }
                }
            ],
            diagnostic_list: [
                {
                    name: "Hypertension",
                    description: "Chronic high blood pressure",
                    status: "Under Observation"
                }
            ],
            lab_results: [
                "Blood Tests",
                "CT Scans",
                "Urinalysis",
                "EKG",
                "Cholesterol Panel"
            ]
        };

        populatePatientData(sampleData);
    } finally {
        loadingOverlay.style.display = 'none';
    }
}

document.addEventListener('DOMContentLoaded', fetchPatientData);