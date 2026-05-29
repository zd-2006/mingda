package com.mingda.server.mapper;

import com.mingda.pojo.entity.Post;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface PostMapper {

    void insert(Post post);

    Post selectById(Long id);

    List<Post> selectList(@Param("category") String category, @Param("sort") String sort,
                          @Param("offset") int offset, @Param("pageSize") int pageSize);

    void incrementCommentCount(Long id);
}
