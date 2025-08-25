package com.example.rss.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseBody;

@Controller
public class HomeController {

    @GetMapping("/")
    public String home() {
        return "index";
    }

    @GetMapping("/health")
    @ResponseBody
    public String health() {
        return "애플리케이션이 정상적으로 실행되고 있습니다!";
    }
}
