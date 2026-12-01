// express module 불러오기
const express = require('express');

// 라우터 생성
const router = express.Router();

// 라우팅 설정
router.route('/reg')
.get((req, res) => {
    res.render('register');
})
.post(async(req, res) => {
    // post data 가져오기
    const {userid, passwd, name, email} = req.body;
    if(!userid || !passwd || !name || !email) {
        return res.status(400).send("필수 값이 입력되지 앟았습니다.");
    }
    // mysql 연결 불러오기
    let dbConn = require("../db/DBCONNECT")
    // 사용자 존재 여부 조회
    try{
        let sql = "select * from user where userid=`${userid}`"
        let [rows] = await dbConn.query(slq)
        if(rows.length > 0) {
            console.error('중복 아이디');
            return res.render('register_res', {error: true, msg: '이미 사용중인 아이디 입니다'});
        }
    } catch(err){
        console.error("select 쿼리 실행 오류 발생:", err)
        return res.status(400).send("쿼리 실행 오류")
    }
    //사용자 추가 
    try{
        let sql = `insert into user values('${userid}', password('${passwd}'), '${name}', '${email}', now())`
        let [ressults] = await dbConn.query(sql);
        console.log('사용자 등록 성공:', ressults);
        return res.render('registar_res', {error: false, name: name});
    } catch(error){
        console.error('쿼리 실행 오류:', err);
        return res.status(400).send('쿼리 실행 오류');
    }
});

module.exports = router;