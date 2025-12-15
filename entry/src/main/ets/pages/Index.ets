import promptAction from '@ohos.promptAction';

/**
 * 数独游戏主组件（兼容低版本DevEco Studio）
 * 核心功能：
 * 1. 初始页面全空格，支持用户自定义数独题目
 * 2. 填数/笔记双模式解题
 * 3. 违规数字实时校验（红色背景+红色字体报错）
 * 4. 提交答案校验/重置数独功能
 */
@Entry
@Component
struct SudokuPage {
  // 选中格子的行索引（-1表示未选中任何格子）
  @State selectedRow: number = -1;
  // 选中格子的列索引（-1表示未选中任何格子）
  @State selectedCol: number = -1;

  /**
   * 用户自定义的初始数独题目
   * 初始值：9x9全0数组（0代表空格）
   * 编辑模式下可由用户自由修改，确认后作为解题基准
   */
  @State initialBoard: number[][] = Array(9).fill(0).map(() => Array(9).fill(0));

  /**
   * 解题过程中的数独数据
   * 初始值：同步initialBoard（全空格）
   * 解题模式下可修改，重置时恢复为用户自定义的initialBoard
   */
  @State board: number[][] = Array(9).fill(0).map(() => Array(9).fill(0));

  /**
   * 笔记数据存储数组
   * 9x9字符串数组，每个格子存储候选数字（如"135"）
   * 仅在解题模式的笔记模式下使用，编辑模式隐藏
   */
  @State notes: string[][] = Array(9).fill('').map(() => Array(9).fill(''));

  /**
   * 用户确认后的基准初始数字（不可修改）
   * 初始值：9x9全0数组，确认编辑后同步initialBoard的值
   * 解题模式下，该数组非0的格子为固定初始数字，不可修改
   */
  @State originalBoard: number[][] = Array(9).fill(0).map(() => Array(9).fill(0));

  /**
   * 解题模式切换：填数/笔记
   * false = 填数模式（默认），true = 笔记模式
   * 仅在解题模式下生效，编辑模式强制为false
   */
  @State isNoteMode: boolean = false;

  /**
   * 初始数字编辑模式开关
   * true = 编辑模式（默认打开页面进入），false = 解题模式
   * 编辑模式下可自定义初始数字，解题模式下仅能填数/加笔记
   */
  @State isEditInitialMode: boolean = true;

  /**
   * 单个格子违规校验（数独核心规则：行/列/九宫格不重复）
   * @param row 待校验格子的行索引
   * @param col 待校验格子的列索引
   * @param num 待校验的数字（1-9）
   * @returns true=违规（重复），false=合法
   */
  private checkIsInvalid(row: number, col: number, num: number): boolean {
    // 空数字（0）无需校验
    if (num === 0) return false;

    // 1. 校验当前行是否有重复数字
    for (let c = 0; c < 9; c++) {
      if (c !== col && this.board[row][c] === num) return true;
    }

    // 2. 校验当前列是否有重复数字
    for (let r = 0; r < 9; r++) {
      if (r !== row && this.board[r][col] === num) return true;
    }

    // 3. 校验当前3x3小九宫格是否有重复数字
    const blockRow = Math.floor(row / 3) * 3; // 九宫格起始行
    const blockCol = Math.floor(col / 3) * 3; // 九宫格起始列
    for (let r = blockRow; r < blockRow + 3; r++) {
      for (let c = blockCol; c < blockCol + 3; c++) {
        if (r !== row && c !== col && this.board[r][c] === num) return true;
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
    if (num < 1 || num > 9) return;
    // 未选中格子时直接返回（避免空操作）
    if (this.selectedRow === -1 || this.selectedCol === -1) return;

    // 分支1：初始数字编辑模式 - 修改用户自定义的初始题目
    if (this.isEditInitialMode) {
      this.initialBoard[this.selectedRow][this.selectedCol] = num;
      this.initialBoard = [...this.initialBoard]; // 强制刷新UI
      this.showToast(`初始数字已设为：${num}`);
      return;
    }

    // 分支2：解题模式 - 初始数字（originalBoard非0）不可修改
    if (this.originalBoard[this.selectedRow][this.selectedCol] !== 0) return;

    // 分支3：笔记模式 - 添加/移除候选数字（排序显示更整齐）
    if (this.isNoteMode) {
      let currentNotes = this.notes[this.selectedRow][this.selectedCol];
      // 已存在该数字 → 移除
      if (currentNotes.includes(num.toString())) {
        currentNotes = currentNotes.replace(num.toString(), '');
      } else {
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
    if (this.selectedRow === -1 || this.selectedCol === -1) return;

    // 分支1：初始数字编辑模式 - 清空为0（空格）
    if (this.isEditInitialMode) {
      this.initialBoard[this.selectedRow][this.selectedCol] = 0;
      this.initialBoard = [...this.initialBoard]; // 强制刷新UI
      this.showToast('初始数字已清空！');
      return;
    }

    // 分支2：解题模式 - 初始数字（originalBoard非0）不可修改
    if (this.originalBoard[this.selectedRow][this.selectedCol] !== 0) return;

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
    } else {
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
    if (isInvalid) return '#ffcccc'; // 违规数字：浅红色背景
    if (isSelected) return '#b3d9ff'; // 选中格子：浅蓝色背景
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

  build() {
    Column() {
      // ========== 数独网格区域 ==========
      Grid() {
        ForEach(
          // 编辑模式显示initialBoard，解题模式显示board
          this.isEditInitialMode ? this.initialBoard : this.board,
          (row: number[], rowIndex: number) => {
            ForEach(row, (num: number, colIndex: number) => {
              GridItem() {
                Stack({ alignContent: Alignment.Center }) {
                  // 笔记文本（仅解题模式显示，编辑模式隐藏）
                  if (!this.isEditInitialMode) {
                    Text(this.notes[rowIndex][colIndex])
                      .fontSize(10)        // 小字体显示候选数
                      .fontColor('#666666') // 灰色字体不刺眼
                      .position({ x: 5, y: 5 }) // 左上角显示
                      .maxLines(1)         // 单行显示避免换行
                      .width('100%');
                  }

                  // 主数字文本（核心显示）
                  Text(num === 0 ? '' : num.toString())
                    .width('100%')
                    .height('100%')
                    .textAlign(TextAlign.Center) // 居中显示
                    .fontSize(20)                // 主数字字体大小
                    .fontWeight(
                      // 编辑模式：所有数字加粗；解题模式：初始数字加粗
                      this.isEditInitialMode
                        ? FontWeight.Bold
                        : (this.originalBoard[rowIndex][colIndex] !== 0 ? FontWeight.Bold : FontWeight.Normal)
                    )
                    .fontColor(
                      // 编辑模式：黑色字体；解题模式：保留红色报错
                      this.isEditInitialMode
                        ? '#000000'
                        : this.getFontColor(rowIndex, colIndex, num)
                    );
                }
                // 背景色（区分编辑/解题模式）
                .backgroundColor(
                  this.isEditInitialMode
                    ? (this.selectedRow === rowIndex && this.selectedCol === colIndex ? '#b3d9ff' : '#f5f5f5')
                    : this.getBgColor(rowIndex, colIndex, num)
                )
                // 基础边框（统一灰色边框）
                .border({
                  width: 1,
                  color: '#ccc'
                })
                // 3x3九宫格加粗分隔（增强视觉分区）
                .border({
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
                })
              }
              // 点击格子触发选中事件
              .onClick(() => {
                this.selectGrid(rowIndex, colIndex);
              })
            })
          }
        )
      }
      // 网格布局：9列等宽，9行等高（标准数独布局）
      .columnsTemplate('1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr')
      .rowsTemplate('1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr')
      .width('95%')  // 加宽网格占比，减少左右留白（适配小屏）
      .height('50%') // 网格高度设为屏幕50%，避免挤压操作区（适配小屏）
      .margin({ top: 20 })

      // ========== 操作按钮区域 ==========
      // Column构造参数space=15：按钮组之间增加间距（避免重叠）
      Column({ space: 15 }) {
        // 1. 初始数字编辑模式切换按钮
        Row() {
          Button(this.isEditInitialMode ? '退出初始数字编辑' : '编辑初始数字')
            .width('80%') // 按钮宽度改为屏幕80%（适配小屏）
            .height(45)   // 增加按钮高度，提升点击体验
            .backgroundColor(this.isEditInitialMode ? '#e53935' : '#1e88e5') // 退出=红色，进入=蓝色
            .fontColor('#ffffff')
            .onClick(() => {
              this.isEditInitialMode = !this.isEditInitialMode;
              this.selectedRow = -1;
              this.selectedCol = -1;
              this.isNoteMode = false; // 编辑模式下强制退出笔记模式
              this.showToast(
                this.isEditInitialMode
                  ? '进入初始数字编辑模式'
                  : '退出初始数字编辑模式'
              );
            })
        }
        // 按钮居中显示
        .justifyContent(FlexAlign.Center)

        // 2. 填数/笔记模式切换按钮（仅解题模式显示）
        if (!this.isEditInitialMode) {
          Row() {
            Button(this.isNoteMode ? '当前：笔记模式' : '当前：填数模式')
              .width('80%')
              .height(45)
              .backgroundColor(this.isNoteMode ? '#9C27B0' : '#2196F3') // 笔记=紫色，填数=蓝色
              .fontColor('#ffffff')
              .onClick(() => {
                this.isNoteMode = !this.isNoteMode;
                this.showToast(this.isNoteMode ? '切换为笔记模式' : '切换为填数模式');
              })
          }
          .justifyContent(FlexAlign.Center)
        }

        // 3. 数字键盘（1-9 + 清空）
        // Column构造参数space=8：键盘行之间增加间距
        Column({ space: 8 }) {
          // 低版本ArkTS兼容写法：
          // Row构造参数space=8：按钮之间间距（属性写法会报错）
          // justifyContent作为Row属性：按钮居中显示
          Row({ space: 8 }) {
            Button('1').width(50).height(50).onClick(() => this.handleNumberClick(1))
            Button('2').width(50).height(50).onClick(() => this.handleNumberClick(2))
            Button('3').width(50).height(50).onClick(() => this.handleNumberClick(3))
          }
          .justifyContent(FlexAlign.Center)

          Row({ space: 8 }) {
            Button('4').width(50).height(50).onClick(() => this.handleNumberClick(4))
            Button('5').width(50).height(50).onClick(() => this.handleNumberClick(5))
            Button('6').width(50).height(50).onClick(() => this.handleNumberClick(6))
          }
          .justifyContent(FlexAlign.Center)

          Row({ space: 8 }) {
            Button('7').width(50).height(50).onClick(() => this.handleNumberClick(7))
            Button('8').width(50).height(50).onClick(() => this.handleNumberClick(8))
            Button('9').width(50).height(50).onClick(() => this.handleNumberClick(9))
            Button('清空').width(50).height(50).backgroundColor('#ff4444').onClick(() => this.clearNumber())
          }
          .justifyContent(FlexAlign.Center)
        }

        // 4. 功能按钮（区分编辑/解题模式）
        if (this.isEditInitialMode) {
          // 编辑模式：确认初始数字按钮
          Row() {
            Button('确认初始数字')
              .width('60%') // 缩小按钮宽度（适配小屏）
              .height(50)
              .backgroundColor('#4CAF50') // 绿色（确认/完成类按钮）
              .fontColor('#ffffff')
              .onClick(() => this.confirmInitialBoard())
          }
          .justifyContent(FlexAlign.Center)
        } else {
          // 解题模式：提交答案 + 重置数独按钮
          // 低版本ArkTS兼容写法：space作为构造参数
          Row({ space: 10 }) {
            Button('提交答案')
              .width('40%')
              .height(50)
              .backgroundColor('#4CAF50') // 绿色（成功/提交类按钮）
              .fontColor('#ffffff')
              .onClick(() => this.submitAnswers())
            Button('重置数独')
              .width('40%')
              .height(50)
              .backgroundColor('#FF9800') // 橙色（重置/警告类按钮）
              .fontColor('#ffffff')
              .onClick(() => this.resetSudoku())
          }
          .justifyContent(FlexAlign.Center)
        }
      }
      .margin({ top: 10 })
      .width('100%')
    }
    .width('100%')
    .height('100%') // 让Column占满屏幕高度（自动分配空间，适配小屏）
    .justifyContent(FlexAlign.Start) // 内容顶部对齐
    .padding(5) // 减少内边距（增加可用空间，适配小屏）
  }
}