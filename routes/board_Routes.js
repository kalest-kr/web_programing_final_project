// express module 불러오기
const express = require('express');

// 라우터 생성
const router = express.Router();

// 라우팅 설정
router.route('/write')
.get((req, res) => {
    if(!req.session.userid) {
        return res.redirect('/user/login');
    }
    res.render('write', {userid: req.session.userid});
})
.post(async(req, res) => {
    if(!req.session.userid) {
        return res.redirect('/user/login');
    }
    // post data 가져오기
    const userid = req.session.userid;
    const {title, content} = req.body;
    if(!userid || !title || !content) {
        return res.status(400).send("필수 값이 입력되지 앟았습니다.");
    }
    // mysql 연결 불러오기
    let dbConn = require("../db/DBCONNECT")
    // 글 등록
    try{
        let sql = "insert into board values(Null,`${userid}, ${title}, ${content}, 0, now(), '')`"
        let [results] = await dbConn.query(sql)
        console.log('글쓰기 성공', results);
        return res.redirect('/board/list');
    } catch(err) {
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
})

//리스트 페이지
router.route('/list{/*page}') // 선택적 파라미터로 page 값 받기
.get(async(req, res) => {
    if(!req.session.userid) {
        return res.redirect('/user/login');
    }
    let page = req.params.page || 0; // page가 없으면 기본 값은 0
    //db 연결
    let dbConn = require("../db/DBCONNECT")
    // 전체 글의 수 확인
    let totalCount = 0; // 전체 글의 수
    let pageCount = 5; //페이지 당 글 수
    let totalPage = 0; // 전체 페이지 수
    let offset = 0; // 첫 번째 글의 위치 설정 변수
    try{
        let sql = 'select count(*) as cnt from board'; // 전체 레코드 조회
        let [results] = await dbConn.query(sql);
        totalCount = results[0].cnt;
        totalPage = Math.ceil(totalCount / pageCount);
        if(page >= totalPage) page = totalPage - 1;
        if(page < 0) page = 0;
        offset = page * pageCount
    }  catch(err) {
        console.error('전체 글 개수 조회 오류', err);
        return res.status(400).send('게시판 목록 조회 오류');
    }
    // 해당 페이지의 글 목록 조회
    try{
        let sql = `select idx, userid, title, reg_date, hit from board order by idx desc limit${offset}, ${pageCount}`
        let [rows] = await dbConn.query(sql)
        return res.render('list', {rows: rows, page: page, totalPage: totalPage})
    }  catch(err){
        console.error(`${page} 페이지 글 목록 조회 오류`, err);
        return res.status(400).send('게시판 목록 조회 오류')
    }
})

//글보기
router.route('/view/:idx{/:page}')
.get(async(req, res) => {
    if(!req.session.userid) {
        return res.redirect('/user/login');
    }
    // 글번호 파라미터 받기
    let idx = req.params.idx;
    let page = Number(req.params.page) || 0;
    let userid = req.session.userid;

    //db 연결
    let dbConn = require('../db/DBCONNECT');

    function nl2br(str){
        if(typeof str != 'string') return str;
        return str.replace(/\n/g, '<br>')
    }

    try{
        // 해당 글 불러오기
        let sql = `update board set hit = hit + 1 where idx = ${idx} and userid != '${userid}'`;
        await dbConn.query(sql);
        sql = `select * from board where idx = ${idx}`;
        let [rows] = await dbConn.query(sql);
        if(rows.length == 0) return res.status(400).send('글이 존재하지 않습니다.');
        // 개행 처리
        rows[0].content = nl2br(rows[0].content);
        return res.render('view', {row: rows[0], page: page, userid: userid});
    } catch(err) {
        console.error(`${idx} 번호글 조회 오류:`, err);
        res.status(400).send('글 조회 오류');
    }
})

router.route('/edit/:idx')
.get((req, res) => {
    if(!req.session.userid) {
        return res.redirect('/user/login');
    }
    let idx = req.params.idx;

    //글을 조회
        //db 연결
    let dbConn = require('../db/DBCONNECT');

    try{
        // 해당 글 불러오기
        let sql = `select * from board where idx = ${idx}`;
        let [rows] = dbConn.query(sql);
        if(rows.length == 0) return res.status(400).send('글이 존재하지 않습니다.');
        if(rows[0].userid != req.session.userid) return res.status(400).send('작성자만 수정할 수 있습니다.');
        return res.render('edit', {row: rows[0]});
    } catch(err) {
        console.error(`${idx} 번호글 조회 오류:`, err);
        res.status(400).send('글 조회 오류');
    }
})
.post(async (req, res) => {
    if(!req.session.userid) {
        return res.redirect('/user/login');
    }
    let idx = req.params.idx;
    // 포스트 데이터 가져오기
    let {title, content} = req.body;
    if(!title || !content) {
        return res.status(400).send('필수값이 입력되지 않았습니다.')
    }
    // db 연결
    let dbConn = require("../db/DBCONNECT")
    try{
        //글 수정 쿼리
        let sql = `update board set title='${title}', content='${content}' where idx = ${idx}`;
        let [results] = await dbConn.query(sql)
        if(results.affectedRows == 0) return res.render('edit_res', {error: true});
        return res.render('edit_res', {error: false})
    } catch(err) {
        console.error('update 쿼리 오류:', {error: true})
        return res.render('edit_res', {error: true})
    }
})

// 글 삭제 라우터
router.route('/del/:idx')
.get((req, res) => {
    if(!req.session.userid) {
        return res.redirect('/user/login');
    }
    let idx = req.params.idx;
    let dbConn = require('../db/DBCONNECT');
    try{
        let sql = `select * from board where idx = ${idx}`;
        let [rows] = dbConn.query(sql);
        if(rows.length == 0) return res.status(400).send('글이 존재하지 않습니다.');
        if(rows[0].userid != req.session.userid) return res.status(400).send('작성자만 삭제할 수 있습니다.');
        return res.render('del', {idx: idx});
    }catch(err) {
        console.error(`${idx} 번호글 조회 오류:`, err);
        res.status(400).send('글 조회 오류');
    }
})
.post(async(req, res) => {
    if(!req.session.userid) {
        return res.redirect('/user/login');
    }
    let idx = req.params.idx;
    //db 연결
    let dbConn = require('../db/DBCONNECT')
    try{
        let sql = `delete from board where idx = ${idx}`;
        let [results] = await dbConn.query(sql);
        if(results.affectedRows == 0) return res.render('del_res', {error: true});
        return res.redirect('/board/list');
    }catch(err) {
        console.error('update 쿼리 오류:', {error: true})
    }
})
//모듈 내보내기
module.exports = router;