package com.mingda.server.mapper;

import com.mingda.pojo.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface UserselvesMapper {

    User selectByOpenid(@Param("openid") String openid);

    void insert(User user);

    User selectById(@Param("id") Long id);

    void updateById(User user);
}
