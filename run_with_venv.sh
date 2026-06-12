#!/bin/zsh
cd /Users/tenoasir/Desktop/files
echo "=== Using virtual environment ==="
echo "Python path: $(pwd)/.venv/bin/python"
./.venv/bin/python --version
echo "=== Installed packages ==="
./.venv/bin/pip list | grep -E "(pandas|numpy|scikit|xgboost|lightgbm|yfinance)"
echo "=== Running ML script ==="
./.venv/bin/python -u ML_SYSTEM_FOR_YOUR_MACHINE.py > ml_script_output.log 2>&1
echo "=== Done! Check ml_script_output.log ==="
