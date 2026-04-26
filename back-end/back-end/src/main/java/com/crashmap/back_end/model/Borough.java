package com.crashmap.back_end.model;

import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

@Entity
@Table(name = "boroughs")
public class Borough {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(unique = true, nullable = false)
    private String name;

    @Column(name = "inner_london", nullable = false)
    private boolean innerLondon;

    @OneToMany(mappedBy = "borough")
    private List<Accident> accidents;

    public Borough() {}

    public Borough(String name, boolean innerLondon) {
        this.name = name;
        this.innerLondon = innerLondon;
    }

    public Integer getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public boolean isInnerLondon() {
        return innerLondon;
    }

    public List<Accident> getAccidents() {
        return accidents;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setInnerLondon(boolean innerLondon) {
        this.innerLondon = innerLondon;
    }

    public void setAccidents(List<Accident> accidents) {
        this.accidents = accidents;
    }
}