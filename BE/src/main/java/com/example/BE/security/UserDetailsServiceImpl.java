package com.example.BE.security;

import com.example.BE.model.User;
import com.example.BE.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

        private final UserService userService;

        @Override
        public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
                User user = userService.findByUsername(username)
                                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

                // Chuẩn hoá role để luôn có tiền tố ROLE_
                String roleName = user.getRole();
                if (!roleName.startsWith("ROLE_")) {
                        roleName = "ROLE_" + roleName;
                }

                List<GrantedAuthority> authorities = Collections.singletonList(new SimpleGrantedAuthority(roleName));

                return new org.springframework.security.core.userdetails.User(
                                user.getUsername(),
                                user.getPassword(),
                                authorities);
        }
}
