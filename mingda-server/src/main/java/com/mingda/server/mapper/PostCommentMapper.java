package com.mingda.server.mapper;

import com.mingda.pojo.entity.PostComment;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface PostCommentMapper {

    void insert(PostComment comment);

    List<PostComment> selectByPostId(Long postId);
}
