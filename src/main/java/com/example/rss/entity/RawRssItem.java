package com.example.rss.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "raw_rss_item")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RawRssItem {
    // 기본 식별
    @Id
    @Column(name = "guid", nullable = false, unique = true, length = 1000)
    private String guid;

    @Column(name = "source", nullable = false, length = 500)
    private String source;

    @Column(name = "title", nullable = false, length = 2000)
    private String title;

    @Column(name = "link", nullable = false, length = 2000)
    private String link;

    // 시각/저자
    @Column(name = "pub_date")
    private LocalDateTime pubDate;

    @Column(name = "updated")
    private LocalDateTime updated;

    @Column(name = "dc_creator", length = 500)
    private String dcCreator;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "rss_item_authors",
                    joinColumns = @JoinColumn(name = "rss_item_guid"))
    @Column(name = "author", length = 500)
    private List<String> author;

    // 본문 - TEXT 타입으로 제한
    @Column(name = "description", columnDefinition = "LONGTEXT")
    private String description;

    @Column(name = "content_encoded", columnDefinition = "LONGTEXT")
    private String contentEncoded;

    // 카테고리/태그
    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "rss_item_categories",
                    joinColumns = @JoinColumn(name = "rss_item_guid"))
    @Column(name = "category", length = 500)
    private List<String> category;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "rss_item_dc_subjects",
                    joinColumns = @JoinColumn(name = "rss_item_guid"))
    @Column(name = "dc_subject", length = 500)
    private List<String> dcSubject;

    // 저작권/라이선스
    @Column(name = "copyright", length = 1000)
    private String copyright;

    @Column(name = "creative_commons_license", length = 1000)
    private String creativeCommonsLicense;

    // 메타/캐시
    @Column(name = "source_feed", length = 2000)
    private String sourceFeed;

    @Column(name = "slash_comments")
    private Integer slashComments;

    // 수집 메타
    @Column(name = "collected_at", nullable = false)
    private LocalDateTime collectedAt;

    @Column(name = "etag", length = 500)
    private String etag;

    @Column(name = "last_modified", length = 500)
    private String lastModified;

    // 큰 데이터는 TEXT로 제한
    @Column(name = "raw_xml", columnDefinition = "TEXT")
    private String rawXml;

    @Column(name = "response_headers", columnDefinition = "TEXT")
    private String responseHeaders;

    @PrePersist
    protected void onCreate() {
        if (collectedAt == null) {
            collectedAt = LocalDateTime.now();
        }
    }
}
