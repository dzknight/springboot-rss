// JSONL File Viewer JavaScript
let currentFile = null;
let currentData = null;
let allColumns = [];

// DOM이 로드되면 파일 목록을 가져옵니다
document.addEventListener('DOMContentLoaded', function() {
    loadFileList();
});

// 파일 목록 로드
function loadFileList() {
    fetch('/api/files/data')
        .then(response => response.json())
        .then(files => {
            const fileList = document.getElementById('fileList');
            if (files.length === 0) {
                fileList.innerHTML = '<li>d:\\data 폴더에 .jsonl 파일이 없습니다.</li>';
                return;
            }
            fileList.innerHTML = '';
            files.forEach(file => {
                const li = document.createElement('li');
                li.textContent = file;
                li.onclick = () => selectFile(file, li);
                fileList.appendChild(li);
            });
        })
        .catch(error => {
            console.error('Error loading files:', error);
            document.getElementById('fileList').innerHTML = '<li class="error">파일 목록 로드 오류</li>';
        });
}

// 파일 선택
function selectFile(fileName, element) {
    // 선택된 파일 하이라이트
    document.querySelectorAll('#fileList li').forEach(li => li.classList.remove('selected'));
    element.classList.add('selected');

    currentFile = fileName;
    loadColumnInfo(fileName);

    // 다른 섹션들 숨기기
    document.getElementById('dataSection').style.display = 'none';
    document.getElementById('saveResult').style.display = 'none';
}

// 컬럼 정보 로드
function loadColumnInfo(fileName) {
    document.getElementById('columnSection').style.display = 'block';
    document.getElementById('columnInfo').innerHTML = '<div class="loading">컬럼 정보 로딩 중...</div>';

    fetch(`/api/files/data/${fileName}/columns`)
        .then(response => response.json())
        .then(data => {
            displayColumnInfo(data);
        })
        .catch(error => {
            console.error('Error loading column info:', error);
            document.getElementById('columnInfo').innerHTML = '<div class="error">컬럼 정보 로드 오류</div>';
        });
}

// 컬럼 정보 표시
function displayColumnInfo(data) {
    const statsDiv = document.getElementById('fileStats');
    statsDiv.innerHTML = `
        <div class="stat-item"><strong>${data.totalRecords}</strong>총 레코드</div>
        <div class="stat-item"><strong>${data.totalColumns}</strong>총 컬럼</div>
    `;

    const columnDiv = document.getElementById('columnInfo');
    let html = '<h4>컬럼 상세 정보:</h4>';
    data.columnDetails.forEach(col => {
        html += `<div class="column-info">
            <strong>${col.name}</strong> (${col.type}) - ${col.count}개 (${col.percentage})
        </div>`;
    });
    columnDiv.innerHTML = html;

    allColumns = data.columns;
    updateColumnSelect();
}

// 컬럼 선택 옵션 업데이트
function updateColumnSelect() {
    const select = document.getElementById('columnSelect');
    select.innerHTML = '<option value="">모든 컬럼</option>';
    allColumns.forEach(col => {
        const option = document.createElement('option');
        option.value = col;
        option.textContent = col;
        select.appendChild(option);
    });
}

// 구조화된 데이터 로드
function loadStructuredData() {
    if (!currentFile) return;

    document.getElementById('dataSection').style.display = 'block';
    document.getElementById('dataTable').innerHTML = '<tr><td class="loading">데이터 로딩 중...</td></tr>';

    fetch(`/api/files/data/${currentFile}/structured`)
        .then(response => response.json())
        .then(data => {
            currentData = data;
            displayDataTable(data);
        })
        .catch(error => {
            console.error('Error loading structured data:', error);
            document.getElementById('dataTable').innerHTML = '<tr><td class="error">데이터 로드 오류</td></tr>';
        });
}

// 데이터베이스에 저장
function saveToDatabase() {
    if (!currentFile) {
        alert('먼저 파일을 선택해주세요.');
        return;
    }

    const saveResult = document.getElementById('saveResult');
    saveResult.style.display = 'block';
    saveResult.innerHTML = '<div class="loading">데이터베이스에 저장 중...</div>';

    fetch(`/api/files/data/${currentFile}/save-to-database`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
    })
    .then(response => response.json())
    .then(result => {
        if (result.error) {
            saveResult.innerHTML = `<div class="error">오류: ${result.error}</div>`;
        } else {
            let html = '<div class="success">';
            html += '<h4>데이터베이스 저장 완료!</h4>';
            html += '<ul>';
            html += `<li><strong>파일명:</strong> ${result.fileName}</li>`;
            html += `<li><strong>처리된 레코드:</strong> ${result.processedCount}개</li>`;
            html += `<li><strong>저장된 레코드:</strong> ${result.savedCount}개</li>`;
            html += `<li><strong>건너뛴 레코드:</strong> ${result.skippedCount}개 (중복)</li>`;
            html += `<li><strong>오류 발생:</strong> ${result.errorCount}개</li>`;
            html += '</ul>';

            if (result.errors && result.errors.length > 0) {
                html += '<h5>오류 상세:</h5><ul>';
                result.errors.slice(0, 5).forEach(error => {
                    html += `<li style="font-size: 0.9em; color: #721c24;">${escapeHtml(error)}</li>`;
                });
                if (result.errors.length > 5) {
                    html += `<li>... 및 ${result.errors.length - 5}개 추가 오류</li>`;
                }
                html += '</ul>';
            }
            html += '</div>';
            saveResult.innerHTML = html;
        }
    })
    .catch(error => {
        console.error('Error saving to database:', error);
        saveResult.innerHTML = '<div class="error">데이터베이스 저장 중 오류가 발생했습니다.</div>';
    });
}

// 데이터 테이블 표시
function displayDataTable(data) {
    const table = document.getElementById('dataTable');
    let html = '<thead><tr>';

    // 헤더 생성
    data.columns.forEach(col => {
        html += `<th>${escapeHtml(col)}</th>`;
    });
    html += '</tr></thead><tbody>';

    // 데이터 행 생성
    data.data.forEach(row => {
        html += '<tr>';
        data.columns.forEach(col => {
            const value = row[col] || '';
            const displayValue = String(value).length > 100
                ? String(value).substring(0, 100) + '...'
                : String(value);
            html += `<td>${escapeHtml(displayValue)}</td>`;
        });
        html += '</tr>';
    });

    html += '</tbody>';
    table.innerHTML = html;
}

// 테이블 필터링
function filterTable() {
    const input = document.getElementById('searchInput');
    const filter = input.value.toLowerCase();
    const table = document.getElementById('dataTable');
    const rows = table.getElementsByTagName('tr');

    for (let i = 1; i < rows.length; i++) {
        let row = rows[i];
        let txtValue = row.textContent || row.innerText;
        if (txtValue.toLowerCase().indexOf(filter) > -1) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    }
}

// 컬럼별 필터링
function filterByColumn() {
    const select = document.getElementById('columnSelect');
    const selectedColumn = select.value;

    if (!selectedColumn || !currentData) {
        displayDataTable(currentData);
        return;
    }

    // 선택된 컬럼만 표시
    const filteredData = {
        columns: [selectedColumn],
        data: currentData.data,
        totalRecords: currentData.totalRecords
    };

    displayDataTable(filteredData);
}

// CSV 내보내기
function exportData() {
    if (!currentData) return;

    let csv = currentData.columns.join(',') + '\n';
    currentData.data.forEach(row => {
        const values = currentData.columns.map(col => {
            const value = row[col] || '';
            return `"${String(value).replace(/"/g, '""')}"`;
        });
        csv += values.join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentFile}_exported.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}

// HTML 이스케이프 유틸리티 함수
function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
