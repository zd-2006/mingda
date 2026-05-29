package com.mingda.pojo.entity;

import lombok.Data;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class RankItem implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;
    private String name;
    private String category;
    private BigDecimal rating;
    private Integer ratingCount;
    private String description;
    private String image;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
