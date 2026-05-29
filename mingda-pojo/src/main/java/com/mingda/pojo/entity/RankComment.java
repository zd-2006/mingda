package com.mingda.pojo.entity;

import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class RankComment implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;
    private Long itemId;
    private Long userId;
    private String content;
    private Long parentId;
    private LocalDateTime createTime;

    // JOIN fields
    private String nickname;
    private String avatar;

    // nested replies
    private List<RankComment> replies;
}
