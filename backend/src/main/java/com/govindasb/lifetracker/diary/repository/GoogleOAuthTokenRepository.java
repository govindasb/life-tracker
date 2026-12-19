package com.govindasb.lifetracker.diary.repository;

import com.govindasb.lifetracker.diary.entity.GoogleOAuthToken;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GoogleOAuthTokenRepository extends JpaRepository<GoogleOAuthToken, String> {
}
