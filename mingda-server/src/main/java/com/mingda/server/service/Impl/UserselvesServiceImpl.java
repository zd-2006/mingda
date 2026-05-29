package com.mingda.server.service.Impl;

import com.mingda.pojo.entity.User;
import com.mingda.server.mapper.UserselvesMapper;
import com.mingda.server.service.UserselvesService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserselvesServiceImpl implements UserselvesService {
    @Autowired
    private UserselvesMapper userselvesMapper;

    @Override
    public User login(User user) {
        User existing = userselvesMapper.selectByOpenid(user.getOpenid());
        if (existing == null) {
            userselvesMapper.insert(user);
            return user;
        } else {
            return existing;
        }
    }

    @Override
    public User getById(Long id) {
        return userselvesMapper.selectById(id);
    }

    @Override
    public void updateById(User user) {
        userselvesMapper.updateById(user);
    }
}
