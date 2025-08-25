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
        alert('먼저 파일을 선택하세요.');
        return;
    }
    const url = `/api/files/data/${encodeURIComponent(currentFile)}/save-to-db`;
    document.getElementById('saveResult').style.display = 'block';
    document.getElementById('saveResult').innerHTML = '저장 중...';
    fetch(url, { method: 'POST' })
        .then(response => response.json())
        .then(result => {
            if (result.success) {
                document.getElementById('saveResult').innerHTML = `<span style='color:green;'>DB 저장 완료! 저장된 행 수: ${result.savedCount}</span>`;
            } else {
                document.getElementById('saveResult').innerHTML = `<span style='color:red;'>저장 실패: ${result.error || '알 수 없는 오류'}</span>`;
            }
        })
        .catch(error => {
            document.getElementById('saveResult').innerHTML = `<span style='color:red;'>저장 중 오류 발생: ${error}</span>`;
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
