// 환경변수 불러오기
require('dotenv').config();

// my sql 불러오기
const mysql = require('mysql2/promise')

//DB 연결 설정
const dbConfig = {
    host: process.env.DBHOST,
    user: process.env.DBUSER,
    password: process.env.DBPASSWD, 
    database: process.env.DATABASE,
    connectionLimit: 5,
    dateStrings: true
};

// 데이터베이스 연결 풀 생성
const connpool = mysql.createPool(dbConfig)

// 모듈 내보내기
module.exports = connpool;