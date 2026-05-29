package com.mingda.server.mapper;

import com.mingda.pojo.entity.RankComment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface RankCommentMapper {

    int insert(RankComment comment);

    List<RankComment> selectByItemId(@Param("itemId") Long itemId);

    List<RankComment> selectReplies(@Param("parentId") Long parentId);
}
