package com.mingda.pojo.entity;

import lombok.Data;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class RankRating implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;
    private Long itemId;
    private Long userId;
    private BigDecimal score;
    private String content;
    private LocalDateTime createTime;
}
