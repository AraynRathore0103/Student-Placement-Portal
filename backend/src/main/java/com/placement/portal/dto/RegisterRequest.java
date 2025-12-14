package com.placement.portal.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String fullName;
    private String email;
    private String enrollmentNumber;
    private String password;
}