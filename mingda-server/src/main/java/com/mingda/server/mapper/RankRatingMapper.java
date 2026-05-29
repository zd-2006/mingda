package com.mingda.server.mapper;

import com.mingda.pojo.entity.RankRating;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.util.List;

@Mapper
public interface RankRatingMapper {

    int insert(RankRating rating);

    RankRating selectByUserAndItem(@Param("userId") Long userId, @Param("itemId") Long itemId);

    List<RankRating> selectByItemId(@Param("itemId") Long itemId);

    BigDecimal avgScoreByItemId(@Param("itemId") Long itemId);

    int countByItemId(@Param("itemId") Long itemId);
}
