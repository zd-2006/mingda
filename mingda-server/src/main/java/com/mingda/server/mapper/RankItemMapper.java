package com.mingda.server.mapper;

import com.mingda.pojo.entity.RankItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface RankItemMapper {

    List<RankItem> selectByCategory(@Param("category") String category);

    RankItem selectById(@Param("id") Long id);

    int insert(RankItem item);

    int updateRating(@Param("id") Long id, @Param("rating") java.math.BigDecimal rating, @Param("ratingCount") int ratingCount);
}
