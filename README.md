# Spring Boot RSS JPA MariaDB Example

MariaDB에 RSS 데이터를 저장하는 Spring Boot 예제 프로젝트입니다.

## 주요 파일
- `RawRssItem.java`: RSS 엔티티
- `RawRssItemRepository.java`: JPA 리포지토리
- `application.properties`: MariaDB 연결 설정
- `SpringbootRssApplication.java`: 메인 클래스

## 실행 방법
1. MariaDB에 `rssdb` 데이터베이스 생성
2. `application.properties`에서 DB 계정/비밀번호 수정
3. `mvn spring-boot:run` 또는 jar 빌드 후 실행

---
Python Pydantic 모델을 Spring Boot JPA 엔티티로 변환한 예시입니다.
