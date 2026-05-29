package com.mingda.pojo.entity;

import lombok.Data;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class Post implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;
    private Long userId;
    private String title;
    private String content;
    private String category;
    private String subTag;
    private String attitude;
    private BigDecimal rating;
    private String imageUrl;
    private Integer commentCount;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;

    // JOIN 查询返回
    private String nickname;
    private String avatar;
}
