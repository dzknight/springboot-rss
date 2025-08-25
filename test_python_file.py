#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""
테스트용 Python 파일
이 파일은 Spring Boot 애플리케이션에서 MariaDB로 저장하는 기능을 테스트하기 위한 샘플 파일입니다.
"""

def hello_world():
    """간단한 Hello World 함수"""
    print("Hello, World!")
    return "Hello from Python!"

def calculate_fibonacci(n):
    """피보나치 수열 계산 함수"""
    if n <= 0:
        return 0
    elif n == 1:
        return 1
    else:
        return calculate_fibonacci(n-1) + calculate_fibonacci(n-2)

def main():
    """메인 함수"""
    print("Python 파일 테스트 시작")
    hello_world()

    # 피보나치 수열 출력
    for i in range(10):
        fib_value = calculate_fibonacci(i)
        print(f"fibonacci({i}) = {fib_value}")

    print("Python 파일 테스트 완료")

if __name__ == "__main__":
    main()
