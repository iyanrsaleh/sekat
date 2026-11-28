cmake_minimum_required(VERSION 3.16)
project(sekat LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(sekat
    src/main.cpp
    src/path.cpp
    src/http.cpp
    src/php.cpp
    src/install.cpp
)

if(WIN32)
    target_link_libraries(sekat PRIVATE winhttp advapi32 shell32 user32)
endif()

target_include_directories(sekat PRIVATE src)
