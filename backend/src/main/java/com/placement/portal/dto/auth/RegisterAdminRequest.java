package com.placement.portal.dto.auth;

import lombok.Data;

@Data
public class RegisterAdminRequest {
    private String fullName;
    private String email;
    private String adminId;
    private String password;
    private String designation;
    private String contact;
    private String adminKey;
}