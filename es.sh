#!/bin/bash

# 脚本名称：generate_eslint_fix.sh
# 功能：从文件读取路径并生成npx eslint --fix命令

# 检查参数
if [ $# -ne 1 ]; then
    echo "用法: $0 <文件路径>"
    echo "示例: $0 file_list.txt"
    exit 1
fi

input_file="$1"

# 检查输入文件是否存在
if [ ! -f "$input_file" ]; then
    echo "错误: 文件 '$input_file' 不存在"
    exit 1
fi

# 输出脚本文件
output_script="eslint_fix_commands.sh"

# 创建输出脚本文件
echo "#!/bin/bash" > "$output_script"
echo "# 自动生成的ESLint修复脚本" >> "$output_script"
echo "# 生成时间: $(date)" >> "$output_script"
echo "" >> "$output_script"

# 计数器
count=0
success_count=0

echo "正在处理文件..."

# 逐行读取输入文件
while IFS= read -r file_path; do
    # 移除前后空格和空行
    file_path=$(echo "$file_path" | xargs)
    
    # 跳过空行
    if [ -z "$file_path" ]; then
        continue
    fi
    
    # 检查文件是否存在
    if [ ! -f "$file_path" ]; then
        echo "警告: 文件不存在 - $file_path" >&2
        continue
    fi
    
    # 生成eslint命令
    echo "npx eslint \"$file_path\" --fix" >> "$output_script"
    
    count=$((count + 1))
    success_count=$((success_count + 1))
    
done < "$input_file"

# 添加执行权限
chmod +x "$output_script"

echo "完成!"
echo "处理了 $count 个文件，成功生成 $success_count 个命令"
echo "生成的脚本: $output_script"
echo ""
echo "运行以下命令执行ESLint修复:"
echo "./$output_script"