"use client";
import React, {useEffect, useState} from 'react';
import {Button, Form, Input} from "antd";
import UserService from "@/services/user.service";
import toast from "react-hot-toast";
import {useQueryClient} from "@tanstack/react-query";

const UserForm = ({initialValues, type, setStep}) => {

  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    }
  }, [form, initialValues?.name, initialValues?.instagram]);

  const submitForm = async (values) => {

    setIsSubmittingForm(true);

    try {
      if (type === 'create') {
        const res = await UserService.createUser(values);

        if (res.status === 200 || res.status === 409) {
          await queryClient.invalidateQueries({queryKey: ['user']});
          setStep(2);
          form.resetFields();
        } else {
          toast.error(res.data?.message || 'Ошибка при создании пользователя');
        }
      }

      if (type === 'update') {
        const res = await UserService.updateUser(values);

        if (res.status === 200) {
          await queryClient.invalidateQueries({queryKey: ['user']});
          toast.success(res.data?.message || 'Данные обновлены');
        } else {
          toast.error(res.data?.message || 'Ошибка при обновлении данных');
        }
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Ошибка запроса');
    } finally {
      setIsSubmittingForm(false);
    }

  }

  return (
    <div className="user-form">
      <Form
        form={form}
        className="user-form__form"
        layout="vertical"
        variant="filled"
        disabled={isSubmittingForm}
        onFinish={submitForm}
        initialValues={initialValues}
        requiredMark={false}
      >
        <div className="user-form__form--fields">
          <Form.Item
            label="Имя"
            name="name"
            rules={[
              { required: true, whitespace: true, message: 'Обязательное поле!' },
              { min: 2, message: 'Минимум 2 символа' },
            ]}
          >
            <Input placeholder="Как к вам обращаться" />
          </Form.Item>
          <Form.Item label="Профиль в Instagram" name="instagram">
            <Input placeholder="username (без @ или ссылка)" />
          </Form.Item>
        </div>
        <div className="user-form__form--footer">
          <Button className="btn default l" type="primary" htmlType="submit">
            {type === 'update' ? 'Обновить' : 'Отправить'}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default UserForm;
