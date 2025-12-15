if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface SudokuPage_Params {
    selectedRow?: number;
    selectedCol?: number;
    initialBoard?: number[][];
    board?: number[][];
    notes?: string[][];
    originalBoard?: number[][];
    isNoteMode?: boolean;
    isEditInitialMode?: boolean;
}
import promptAction from "@ohos:promptAction";
class SudokuPage extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__selectedRow = new ObservedPropertySimplePU(-1, this, "selectedRow");
        this.__selectedCol = new ObservedPropertySimplePU(-1, this, "selectedCol");
        this.__initialBoard = new ObservedPropertyObjectPU(Array(9).fill(0).map(() => Array(9).fill(0)), this, "initialBoard");
        this.__board = new ObservedPropertyObjectPU(Array(9).fill(0).map(() => Array(9).fill(0)), this, "board");
        this.__notes = new ObservedPropertyObjectPU(Array(9).fill('').map(() => Array(9).fill('')), this, "notes");
        this.__originalBoard = new ObservedPropertyObjectPU(Array(9).fill(0).map(() => Array(9).fill(0)), this, "originalBoard");
        this.__isNoteMode = new ObservedPropertySimplePU(false, this, "isNoteMode");
        this.__isEditInitialMode = new ObservedPropertySimplePU(true, this, "isEditInitialMode");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: SudokuPage_Params) {
        if (params.selectedRow !== undefined) {
            this.selectedRow = params.selectedRow;
        }
        if (params.selectedCol !== undefined) {
            this.selectedCol = params.selectedCol;
        }
        if (params.initialBoard !== undefined) {
            this.initialBoard = params.initialBoard;
        }
        if (params.board !== undefined) {
            this.board = params.board;
        }
        if (params.notes !== undefined) {
            this.notes = params.notes;
        }
        if (params.originalBoard !== undefined) {
            this.originalBoard = params.originalBoard;
        }
        if (params.isNoteMode !== undefined) {
            this.isNoteMode = params.isNoteMode;
        }
        if (params.isEditInitialMode !== undefined) {
            this.isEditInitialMode = params.isEditInitialMode;
        }
    }
    updateStateVars(params: SudokuPage_Params) {
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__selectedRow.purgeDependencyOnElmtId(rmElmtId);
        this.__selectedCol.purgeDependencyOnElmtId(rmElmtId);
        this.__initialBoard.purgeDependencyOnElmtId(rmElmtId);
        this.__board.purgeDependencyOnElmtId(rmElmtId);
        this.__notes.purgeDependencyOnElmtId(rmElmtId);
        this.__originalBoard.purgeDependencyOnElmtId(rmElmtId);
        this.__isNoteMode.purgeDependencyOnElmtId(rmElmtId);
        this.__isEditInitialMode.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__selectedRow.aboutToBeDeleted();
        this.__selectedCol.aboutToBeDeleted();
        this.__initialBoard.aboutToBeDeleted();
        this.__board.aboutToBeDeleted();
        this.__notes.aboutToBeDeleted();
        this.__originalBoard.aboutToBeDeleted();
        this.__isNoteMode.aboutToBeDeleted();
        this.__isEditInitialMode.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    // 选中格子的行索引（-1表示未选中任何格子）
    private __selectedRow: ObservedPropertySimplePU<number>;
    get selectedRow() {
        return this.__selectedRow.get();
    }
    set selectedRow(newValue: number) {
        this.__selectedRow.set(newValue);
    }
    // 选中格子的列索引（-1表示未选中任何格子）
    private __selectedCol: ObservedPropertySimplePU<number>;
    get selectedCol() {
        return this.__selectedCol.get();
    }
    set selectedCol(newValue: number) {
        this.__selectedCol.set(newValue);
    }
    /**
     * 用户自定义的初始数独题目
     * 初始值：9x9全0数组（0代表空格）
     * 编辑模式下可由用户自由修改，确认后作为解题基准
     */
    private __initialBoard: ObservedPropertyObjectPU<number[][]>;
    get initialBoard() {
        return this.__initialBoard.get();
    }
    set initialBoard(newValue: number[][]) {
        this.__initialBoard.set(newValue);
    }
    /**
     * 解题过程中的数独数据
     * 初始值：同步initialBoard（全空格）
     * 解题模式下可修改，重置时恢复为用户自定义的initialBoard
     */
    private __board: ObservedPropertyObjectPU<number[][]>;
    get board() {
        return this.__board.get();
    }
    set board(newValue: number[][]) {
        this.__board.set(newValue);
    }
    /**
     * 笔记数据存储数组
     * 9x9字符串数组，每个格子存储候选数字（如"135"）
     * 仅在解题模式的笔记模式下使用，编辑模式隐藏
     */
    private __notes: ObservedPropertyObjectPU<string[][]>;
    get notes() {
        return this.__notes.get();
    }
    set notes(newValue: string[][]) {
        this.__notes.set(newValue);
    }
    /**
     * 用户确认后的基准初始数字（不可修改）
     * 初始值：9x9全0数组，确认编辑后同步initialBoard的值
     * 解题模式下，该数组非0的格子为固定初始数字，不可修改
     */
    private __originalBoard: ObservedPropertyObjectPU<number[][]>;
    get originalBoard() {
        return this.__originalBoard.get();
    }
    set originalBoard(newValue: number[][]) {
        this.__originalBoard.set(newValue);
    }
    /**
     * 解题模式切换：填数/笔记
     * false = 填数模式（默认），true = 笔记模式
     * 仅在解题模式下生效，编辑模式强制为false
     */
    private __isNoteMode: ObservedPropertySimplePU<boolean>;
    get isNoteMode() {
        return this.__isNoteMode.get();
    }
    set isNoteMode(newValue: boolean) {
        this.__isNoteMode.set(newValue);
    }
    /**
     * 初始数字编辑模式开关
     * true = 编辑模式（默认打开页面进入），false = 解题模式
     * 编辑模式下可自定义初始数字，解题模式下仅能填数/加笔记
     */
    private __isEditInitialMode: ObservedPropertySimplePU<boolean>;
    get isEditInitialMode() {
        return this.__isEditInitialMode.get();
    }
    set isEditInitialMode(newValue: boolean) {
        this.__isEditInitialMode.set(newValue);
    }
    /**
     * 单个格子违规校验（数独核心规则：行/列/九宫格不重复）
     * @param row 待校验格子的行索引
     * @param col 待校验格子的列索引
     * @param num 待校验的数字（1-9）
     * @returns true=违规（重复），false=合法
     */
    private checkIsInvalid(row: number, col: number, num: number): boolean {
        // 空数字（0）无需校验
        if (num === 0)
            return false;
        // 1. 校验当前行是否有重复数字
        for (let c = 0; c < 9; c++) {
            if (c !== col && this.board[row][c] === num)
                return true;
        }
        // 2. 校验当前列是否有重复数字
        for (let r = 0; r < 9; r++) {
            if (r !== row && this.board[r][col] === num)
                return true;
        }
        // 3. 校验当前3x3小九宫格是否有重复数字
        const blockRow = Math.floor(row / 3) * 3; // 九宫格起始行
        const blockCol = Math.floor(col / 3) * 3; // 九宫格起始列
        for (let r = blockRow; r < blockRow + 3; r++) {
            for (let c = blockCol; c < blockCol + 3; c++) {
                if (r !== row && c !== col && this.board[r][c] === num)
                    return true;
            }
        }
        return false;
    }
    /**
     * 全量答案校验（提交答案时调用）
     * 校验规则：1. 无空格（所有格子填1-9）  2. 所有数字都合法（无重复）
     * @returns true=通关，false=未通关（提示空格/错误）
     */
    private checkAllAnswers(): boolean {
        // 第一步：校验是否有未填的空格（值为0）
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (this.board[r][c] === 0) {
                    this.showToast('还有空格没填哦！');
                    return false;
                }
            }
        }
        // 第二步：校验所有数字是否符合数独规则
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (this.checkIsInvalid(r, c, this.board[r][c])) {
                    this.showToast('还有错误的数字哦！');
                    return false;
                }
            }
        }
        return true;
    }
    /**
     * 弹出轻提示框
     * @param msg 提示文本内容
     */
    private showToast(msg: string) {
        promptAction.showToast({ message: msg, duration: 2000 });
    }
    /**
     * 处理数字键盘点击事件（核心逻辑分支）
     * 分支1：编辑模式 → 修改initialBoard（自定义初始数字）
     * 分支2：解题模式-笔记模式 → 添加/移除候选数字
     * 分支3：解题模式-填数模式 → 填入数字并校验违规
     * @param num 点击的数字（1-9）
     */
    private handleNumberClick(num: number) {
        // 边界防护：仅允许1-9的数字（过滤非法输入）
        if (num < 1 || num > 9)
            return;
        // 未选中格子时直接返回（避免空操作）
        if (this.selectedRow === -1 || this.selectedCol === -1)
            return;
        // 分支1：初始数字编辑模式 - 修改用户自定义的初始题目
        if (this.isEditInitialMode) {
            this.initialBoard[this.selectedRow][this.selectedCol] = num;
            this.initialBoard = [...this.initialBoard]; // 强制刷新UI
            this.showToast(`初始数字已设为：${num}`);
            return;
        }
        // 分支2：解题模式 - 初始数字（originalBoard非0）不可修改
        if (this.originalBoard[this.selectedRow][this.selectedCol] !== 0)
            return;
        // 分支3：笔记模式 - 添加/移除候选数字（排序显示更整齐）
        if (this.isNoteMode) {
            let currentNotes = this.notes[this.selectedRow][this.selectedCol];
            // 已存在该数字 → 移除
            if (currentNotes.includes(num.toString())) {
                currentNotes = currentNotes.replace(num.toString(), '');
            }
            else {
                // 不存在 → 添加并排序
                currentNotes += num.toString();
                currentNotes = currentNotes.split('').sort().join('');
            }
            this.notes[this.selectedRow][this.selectedCol] = currentNotes;
            this.notes = [...this.notes]; // 强制刷新UI
        }
        // 分支4：填数模式 - 填入数字并校验是否违规
        else {
            if (this.checkIsInvalid(this.selectedRow, this.selectedCol, num)) {
                this.showToast('数字重复，填错啦！');
            }
            this.board[this.selectedRow][this.selectedCol] = num;
            this.board = [...this.board]; // 强制刷新UI
        }
    }
    /**
     * 清空按钮点击事件（对应handleNumberClick的反向操作）
     * 分支1：编辑模式 → 清空为0（空格）
     * 分支2：解题模式-笔记模式 → 清空当前格子笔记
     * 分支3：解题模式-填数模式 → 清空数字为0（空格）
     */
    private clearNumber() {
        // 未选中格子时直接返回
        if (this.selectedRow === -1 || this.selectedCol === -1)
            return;
        // 分支1：初始数字编辑模式 - 清空为0（空格）
        if (this.isEditInitialMode) {
            this.initialBoard[this.selectedRow][this.selectedCol] = 0;
            this.initialBoard = [...this.initialBoard]; // 强制刷新UI
            this.showToast('初始数字已清空！');
            return;
        }
        // 分支2：解题模式 - 初始数字（originalBoard非0）不可修改
        if (this.originalBoard[this.selectedRow][this.selectedCol] !== 0)
            return;
        // 分支3：笔记模式 - 清空当前格子的笔记
        if (this.isNoteMode) {
            this.notes[this.selectedRow][this.selectedCol] = '';
            this.notes = [...this.notes]; // 强制刷新UI
            this.showToast('笔记已清空！');
        }
        // 分支4：填数模式 - 清空数字为0（空格）
        else {
            this.board[this.selectedRow][this.selectedCol] = 0;
            this.board = [...this.board]; // 强制刷新UI
        }
    }
    /**
     * 格子点击事件 - 选中/取消选中格子
     * @param rowIndex 点击格子的行索引
     * @param colIndex 点击格子的列索引
     */
    private selectGrid(rowIndex: number, colIndex: number) {
        // 分支1：编辑模式 - 所有格子都可选中（自定义初始数字）
        if (this.isEditInitialMode) {
            this.selectedRow = rowIndex;
            this.selectedCol = colIndex;
            this.showToast(`选中第${rowIndex + 1}行第${colIndex + 1}列（编辑初始数字）`);
            return;
        }
        // 分支2：解题模式 - 仅空白格子（originalBoard为0）可选中
        if (this.originalBoard[rowIndex][colIndex] === 0) {
            this.selectedRow = rowIndex;
            this.selectedCol = colIndex;
        }
        else {
            // 初始数字不可选中，重置选中状态并提示
            this.selectedRow = -1;
            this.selectedCol = -1;
            this.showToast('初始数字不能改');
        }
    }
    /**
     * 提交答案按钮点击事件
     * 调用全量校验，通关则弹出恭喜提示
     */
    private submitAnswers() {
        const isAllCorrect = this.checkAllAnswers();
        if (isAllCorrect) {
            this.showToast('恭喜通关！🎉');
        }
    }
    /**
     * 重置数独按钮点击事件
     * 恢复为用户自定义的初始数字状态，清空笔记，重置模式
     */
    private resetSudoku() {
        // 重置解题数据为用户自定义的初始题目
        this.board = JSON.parse(JSON.stringify(this.initialBoard));
        // 清空所有笔记
        this.notes = Array(9).fill('').map(() => Array(9).fill(''));
        // 重置选中状态
        this.selectedRow = -1;
        this.selectedCol = -1;
        // 重置为填数模式
        this.isNoteMode = false;
        this.showToast('数独已重置为初始状态！');
    }
    /**
     * 确认初始数字按钮点击事件（编辑模式→解题模式）
     * 将用户编辑的initialBoard同步到originalBoard（设为不可修改的基准）
     * 退出编辑模式，进入解题模式
     */
    private confirmInitialBoard() {
        // 同步用户自定义的初始题目到基准数组（不可修改）
        this.originalBoard = JSON.parse(JSON.stringify(this.initialBoard));
        // 初始化解题数据为用户自定义的题目
        this.board = JSON.parse(JSON.stringify(this.initialBoard));
        // 退出编辑模式
        this.isEditInitialMode = false;
        // 重置选中状态
        this.selectedRow = -1;
        this.selectedCol = -1;
        this.showToast('初始数字已确认！开始解题吧～');
    }
    /**
     * 计算格子背景色（视觉化报错）
     * @param row 行索引
     * @param col 列索引
     * @param num 格子数字
     * @returns 背景色值：违规=浅红(#ffcccc)，选中=浅蓝(#b3d9ff)，默认=浅灰(#f5f5f5)
     */
    private getBgColor(row: number, col: number, num: number): string {
        const isInvalid = num !== 0 ? this.checkIsInvalid(row, col, num) : false;
        const isSelected = this.selectedRow === row && this.selectedCol === col;
        if (isInvalid)
            return '#ffcccc'; // 违规数字：浅红色背景
        if (isSelected)
            return '#b3d9ff'; // 选中格子：浅蓝色背景
        return '#f5f5f5'; // 默认：浅灰色背景
    }
    /**
     * 计算格子字体色（视觉化报错）
     * @param row 行索引
     * @param col 列索引
     * @param num 格子数字
     * @returns 字体色值：违规=红色(#ff0000)，默认=黑色(#000000)
     */
    private getFontColor(row: number, col: number, num: number): string {
        const isInvalid = num !== 0 ? this.checkIsInvalid(row, col, num) : false;
        return isInvalid ? '#ff0000' : '#000000'; // 违规数字：红色字体，默认：黑色
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.debugLine("entry/src/main/ets/pages/Index.ets(313:5)", "entry");
            Column.width('100%');
            Column.height('100%');
            Column.justifyContent(FlexAlign.Start);
            Column.padding(5);
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // ========== 数独网格区域 ==========
            Grid.create();
            Grid.debugLine("entry/src/main/ets/pages/Index.ets(315:7)", "entry");
            // ========== 数独网格区域 ==========
            Grid.columnsTemplate('1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr');
            // ========== 数独网格区域 ==========
            Grid.rowsTemplate('1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr');
            // ========== 数独网格区域 ==========
            Grid.width('95%');
            // ========== 数独网格区域 ==========
            Grid.height('50%');
            // ========== 数独网格区域 ==========
            Grid.margin({ top: 20 });
        }, Grid);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            ForEach.create();
            const forEachItemGenFunction = (_item, rowIndex: number) => {
                const row = _item;
                this.observeComponentCreation2((elmtId, isInitialRender) => {
                    ForEach.create();
                    const forEachItemGenFunction = (_item, colIndex: number) => {
                        const num = _item;
                        {
                            const itemCreation2 = (elmtId, isInitialRender) => {
                                GridItem.create(() => { }, false);
                                GridItem.onClick(() => {
                                    this.selectGrid(rowIndex, colIndex);
                                });
                                GridItem.debugLine("entry/src/main/ets/pages/Index.ets(321:15)", "entry");
                            };
                            const observedDeepRender = () => {
                                this.observeComponentCreation2(itemCreation2, GridItem);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    Stack.create({ alignContent: Alignment.Center });
                                    Stack.debugLine("entry/src/main/ets/pages/Index.ets(322:17)", "entry");
                                    Stack.backgroundColor(this.isEditInitialMode
                                        ? (this.selectedRow === rowIndex && this.selectedCol === colIndex ? '#b3d9ff' : '#f5f5f5')
                                        : this.getBgColor(rowIndex, colIndex, num));
                                    Stack.border({
                                        width: 1,
                                        color: '#ccc'
                                    });
                                    Stack.border({
                                        width: {
                                            top: rowIndex % 3 === 0 ? 2 : 1,
                                            left: colIndex % 3 === 0 ? 2 : 1,
                                            right: 1,
                                            bottom: 1
                                        },
                                        color: {
                                            top: rowIndex % 3 === 0 ? '#000' : '#ccc',
                                            left: colIndex % 3 === 0 ? '#000' : '#ccc',
                                            right: '#ccc',
                                            bottom: '#ccc'
                                        }
                                    });
                                }, Stack);
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    If.create();
                                    // 笔记文本（仅解题模式显示，编辑模式隐藏）
                                    if (!this.isEditInitialMode) {
                                        this.ifElseBranchUpdateFunction(0, () => {
                                            this.observeComponentCreation2((elmtId, isInitialRender) => {
                                                Text.create(this.notes[rowIndex][colIndex]);
                                                Text.debugLine("entry/src/main/ets/pages/Index.ets(325:21)", "entry");
                                                Text.fontSize(10);
                                                Text.fontColor('#666666');
                                                Text.position({ x: 5, y: 5 });
                                                Text.maxLines(1);
                                                Text.width('100%');
                                            }, Text);
                                            Text.pop();
                                        });
                                    }
                                    // 主数字文本（核心显示）
                                    else {
                                        this.ifElseBranchUpdateFunction(1, () => {
                                        });
                                    }
                                }, If);
                                If.pop();
                                this.observeComponentCreation2((elmtId, isInitialRender) => {
                                    // 主数字文本（核心显示）
                                    Text.create(num === 0 ? '' : num.toString());
                                    Text.debugLine("entry/src/main/ets/pages/Index.ets(334:19)", "entry");
                                    // 主数字文本（核心显示）
                                    Text.width('100%');
                                    // 主数字文本（核心显示）
                                    Text.height('100%');
                                    // 主数字文本（核心显示）
                                    Text.textAlign(TextAlign.Center);
                                    // 主数字文本（核心显示）
                                    Text.fontSize(20);
                                    // 主数字文本（核心显示）
                                    Text.fontWeight(
                                    // 编辑模式：所有数字加粗；解题模式：初始数字加粗
                                    this.isEditInitialMode
                                        ? FontWeight.Bold
                                        : (this.originalBoard[rowIndex][colIndex] !== 0 ? FontWeight.Bold : FontWeight.Normal));
                                    // 主数字文本（核心显示）
                                    Text.fontColor(
                                    // 编辑模式：黑色字体；解题模式：保留红色报错
                                    this.isEditInitialMode
                                        ? '#000000'
                                        : this.getFontColor(rowIndex, colIndex, num));
                                }, Text);
                                // 主数字文本（核心显示）
                                Text.pop();
                                Stack.pop();
                                GridItem.pop();
                            };
                            observedDeepRender();
                        }
                    };
                    this.forEachUpdateFunction(elmtId, row, forEachItemGenFunction, undefined, true, false);
                }, ForEach);
                ForEach.pop();
            };
            this.forEachUpdateFunction(elmtId, 
            // 编辑模式显示initialBoard，解题模式显示board
            this.isEditInitialMode ? this.initialBoard : this.board, forEachItemGenFunction, undefined, true, false);
        }, ForEach);
        ForEach.pop();
        // ========== 数独网格区域 ==========
        Grid.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // ========== 操作按钮区域 ==========
            // Column构造参数space=15：按钮组之间增加间距（避免重叠）
            Column.create({ space: 15 });
            Column.debugLine("entry/src/main/ets/pages/Index.ets(396:7)", "entry");
            // ========== 操作按钮区域 ==========
            // Column构造参数space=15：按钮组之间增加间距（避免重叠）
            Column.margin({ top: 10 });
            // ========== 操作按钮区域 ==========
            // Column构造参数space=15：按钮组之间增加间距（避免重叠）
            Column.width('100%');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 1. 初始数字编辑模式切换按钮
            Row.create();
            Row.debugLine("entry/src/main/ets/pages/Index.ets(398:9)", "entry");
            // 1. 初始数字编辑模式切换按钮
            Row.justifyContent(FlexAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel(this.isEditInitialMode ? '退出初始数字编辑' : '编辑初始数字');
            Button.debugLine("entry/src/main/ets/pages/Index.ets(399:11)", "entry");
            Button.width('80%');
            Button.height(45);
            Button.backgroundColor(this.isEditInitialMode ? '#e53935' : '#1e88e5');
            Button.fontColor('#ffffff');
            Button.onClick(() => {
                this.isEditInitialMode = !this.isEditInitialMode;
                this.selectedRow = -1;
                this.selectedCol = -1;
                this.isNoteMode = false; // 编辑模式下强制退出笔记模式
                this.showToast(this.isEditInitialMode
                    ? '进入初始数字编辑模式'
                    : '退出初始数字编辑模式');
            });
        }, Button);
        Button.pop();
        // 1. 初始数字编辑模式切换按钮
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 2. 填数/笔记模式切换按钮（仅解题模式显示）
            if (!this.isEditInitialMode) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(421:11)", "entry");
                        Row.justifyContent(FlexAlign.Center);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel(this.isNoteMode ? '当前：笔记模式' : '当前：填数模式');
                        Button.debugLine("entry/src/main/ets/pages/Index.ets(422:13)", "entry");
                        Button.width('80%');
                        Button.height(45);
                        Button.backgroundColor(this.isNoteMode ? '#9C27B0' : '#2196F3');
                        Button.fontColor('#ffffff');
                        Button.onClick(() => {
                            this.isNoteMode = !this.isNoteMode;
                            this.showToast(this.isNoteMode ? '切换为笔记模式' : '切换为填数模式');
                        });
                    }, Button);
                    Button.pop();
                    Row.pop();
                });
            }
            // 3. 数字键盘（1-9 + 清空）
            // Column构造参数space=8：键盘行之间增加间距
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 3. 数字键盘（1-9 + 清空）
            // Column构造参数space=8：键盘行之间增加间距
            Column.create({ space: 8 });
            Column.debugLine("entry/src/main/ets/pages/Index.ets(437:9)", "entry");
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 低版本ArkTS兼容写法：
            // Row构造参数space=8：按钮之间间距（属性写法会报错）
            // justifyContent作为Row属性：按钮居中显示
            Row.create({ space: 8 });
            Row.debugLine("entry/src/main/ets/pages/Index.ets(441:11)", "entry");
            // 低版本ArkTS兼容写法：
            // Row构造参数space=8：按钮之间间距（属性写法会报错）
            // justifyContent作为Row属性：按钮居中显示
            Row.justifyContent(FlexAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('1');
            Button.debugLine("entry/src/main/ets/pages/Index.ets(442:13)", "entry");
            Button.width(50);
            Button.height(50);
            Button.onClick(() => this.handleNumberClick(1));
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('2');
            Button.debugLine("entry/src/main/ets/pages/Index.ets(443:13)", "entry");
            Button.width(50);
            Button.height(50);
            Button.onClick(() => this.handleNumberClick(2));
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('3');
            Button.debugLine("entry/src/main/ets/pages/Index.ets(444:13)", "entry");
            Button.width(50);
            Button.height(50);
            Button.onClick(() => this.handleNumberClick(3));
        }, Button);
        Button.pop();
        // 低版本ArkTS兼容写法：
        // Row构造参数space=8：按钮之间间距（属性写法会报错）
        // justifyContent作为Row属性：按钮居中显示
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.debugLine("entry/src/main/ets/pages/Index.ets(448:11)", "entry");
            Row.justifyContent(FlexAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('4');
            Button.debugLine("entry/src/main/ets/pages/Index.ets(449:13)", "entry");
            Button.width(50);
            Button.height(50);
            Button.onClick(() => this.handleNumberClick(4));
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('5');
            Button.debugLine("entry/src/main/ets/pages/Index.ets(450:13)", "entry");
            Button.width(50);
            Button.height(50);
            Button.onClick(() => this.handleNumberClick(5));
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('6');
            Button.debugLine("entry/src/main/ets/pages/Index.ets(451:13)", "entry");
            Button.width(50);
            Button.height(50);
            Button.onClick(() => this.handleNumberClick(6));
        }, Button);
        Button.pop();
        Row.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Row.create({ space: 8 });
            Row.debugLine("entry/src/main/ets/pages/Index.ets(455:11)", "entry");
            Row.justifyContent(FlexAlign.Center);
        }, Row);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('7');
            Button.debugLine("entry/src/main/ets/pages/Index.ets(456:13)", "entry");
            Button.width(50);
            Button.height(50);
            Button.onClick(() => this.handleNumberClick(7));
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('8');
            Button.debugLine("entry/src/main/ets/pages/Index.ets(457:13)", "entry");
            Button.width(50);
            Button.height(50);
            Button.onClick(() => this.handleNumberClick(8));
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('9');
            Button.debugLine("entry/src/main/ets/pages/Index.ets(458:13)", "entry");
            Button.width(50);
            Button.height(50);
            Button.onClick(() => this.handleNumberClick(9));
        }, Button);
        Button.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Button.createWithLabel('清空');
            Button.debugLine("entry/src/main/ets/pages/Index.ets(459:13)", "entry");
            Button.width(50);
            Button.height(50);
            Button.backgroundColor('#ff4444');
            Button.onClick(() => this.clearNumber());
        }, Button);
        Button.pop();
        Row.pop();
        // 3. 数字键盘（1-9 + 清空）
        // Column构造参数space=8：键盘行之间增加间距
        Column.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 4. 功能按钮（区分编辑/解题模式）
            if (this.isEditInitialMode) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 编辑模式：确认初始数字按钮
                        Row.create();
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(467:11)", "entry");
                        // 编辑模式：确认初始数字按钮
                        Row.justifyContent(FlexAlign.Center);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('确认初始数字');
                        Button.debugLine("entry/src/main/ets/pages/Index.ets(468:13)", "entry");
                        Button.width('60%');
                        Button.height(50);
                        Button.backgroundColor('#4CAF50');
                        Button.fontColor('#ffffff');
                        Button.onClick(() => this.confirmInitialBoard());
                    }, Button);
                    Button.pop();
                    // 编辑模式：确认初始数字按钮
                    Row.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        // 解题模式：提交答案 + 重置数独按钮
                        // 低版本ArkTS兼容写法：space作为构造参数
                        Row.create({ space: 10 });
                        Row.debugLine("entry/src/main/ets/pages/Index.ets(479:11)", "entry");
                        // 解题模式：提交答案 + 重置数独按钮
                        // 低版本ArkTS兼容写法：space作为构造参数
                        Row.justifyContent(FlexAlign.Center);
                    }, Row);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('提交答案');
                        Button.debugLine("entry/src/main/ets/pages/Index.ets(480:13)", "entry");
                        Button.width('40%');
                        Button.height(50);
                        Button.backgroundColor('#4CAF50');
                        Button.fontColor('#ffffff');
                        Button.onClick(() => this.submitAnswers());
                    }, Button);
                    Button.pop();
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Button.createWithLabel('重置数独');
                        Button.debugLine("entry/src/main/ets/pages/Index.ets(486:13)", "entry");
                        Button.width('40%');
                        Button.height(50);
                        Button.backgroundColor('#FF9800');
                        Button.fontColor('#ffffff');
                        Button.onClick(() => this.resetSudoku());
                    }, Button);
                    Button.pop();
                    // 解题模式：提交答案 + 重置数独按钮
                    // 低版本ArkTS兼容写法：space作为构造参数
                    Row.pop();
                });
            }
        }, If);
        If.pop();
        // ========== 操作按钮区域 ==========
        // Column构造参数space=15：按钮组之间增加间距（避免重叠）
        Column.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
    static getEntryName(): string {
        return "SudokuPage";
    }
}
registerNamedRoute(() => new SudokuPage(undefined, {}), "", { bundleName: "com.example.sudoku_selffilling_practice", moduleName: "entry", pagePath: "pages/Index", pageFullPath: "entry/src/main/ets/pages/Index", integratedHsp: "false" });
